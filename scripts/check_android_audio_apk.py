#!/usr/bin/env python3
"""Check the delivered APK, not source rules, for the JNI audio player removed by R8."""

import argparse
import struct
import sys
import zipfile


PLAYER = "Lcom/margelo/nitro/audiorecorderplayer/HybridAudioRecorderPlayer;"
LIBRARY = "lib/arm64-v8a/libNitroAudioRecorderPlayer.so"


def defines_player(data):
    if not data.startswith(b"dex\n"):
        return False

    def uint(offset):
        return struct.unpack_from("<I", data, offset)[0]

    strings, types = uint(60), uint(68)
    count, classes = uint(96), uint(100)
    for index in range(count):
        type_index = uint(classes + 32 * index)
        string_index = uint(types + 4 * type_index)
        offset = uint(strings + 4 * string_index)
        # Skip the ULEB128 UTF-16 length before the null-terminated descriptor.
        while data[offset] & 128:
            offset += 1
        offset += 1
        descriptor = data[offset:data.index(0, offset)].decode("utf-8", errors="replace")
        if descriptor == PLAYER:
            return True
    return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", help="Path to the final minified Android APK")
    args = parser.parse_args()
    with zipfile.ZipFile(args.apk) as apk:
        names = apk.namelist()
        has_player = any(
            defines_player(apk.read(name))
            for name in names if name.startswith("classes") and name.endswith(".dex")
        )
        has_library = LIBRARY in names and apk.getinfo(LIBRARY).file_size > 0
    if not has_player or not has_library:
        print(f"FAIL: audio player class retained={has_player}, arm64 library present={has_library}")
        return 1
    print("PASS: APK retains the JNI audio player class and arm64 native library")
    return 0


if __name__ == "__main__":
    sys.exit(main())
