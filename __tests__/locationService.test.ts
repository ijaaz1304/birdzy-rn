jest.mock("@react-native-community/geolocation", () => ({
  __esModule: true,
  default: { getCurrentPosition: jest.fn() },
}));
import Geolocation from "@react-native-community/geolocation";
import { getCurrentLocation } from "../src/utils/locationService";

type Success = (position: {
  coords: Record<string, number | null>;
  timestamp: number;
}) => void;

const position = {
  coords: {
    latitude: 47.6,
    longitude: -122.3,
    accuracy: 10,
    altitude: null,
    heading: null,
    speed: null,
  },
  timestamp: 0,
};

describe("getCurrentLocation", () => {
  let getCurrentPosition: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    getCurrentPosition = jest
      .mocked(Geolocation.getCurrentPosition)
      .mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("shares one device lookup between overlapping callers with the same options", async () => {
    let succeed: Success = () => {};
    getCurrentPosition.mockImplementation((ok: Success) => {
      succeed = ok;
    });

    const first = getCurrentLocation({
      enableHighAccuracy: false,
      timeout: 8000,
    });
    const second = getCurrentLocation({
      enableHighAccuracy: false,
      timeout: 8000,
    });
    succeed(position);

    await expect(first).resolves.toMatchObject({
      latitude: 47.6,
      longitude: -122.3,
    });
    await expect(second).resolves.toMatchObject({ latitude: 47.6 });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it("does not share a lookup between callers with different options", () => {
    getCurrentPosition.mockImplementation(() => {});
    const a = getCurrentLocation({ maximumAge: 10000 }).catch(() => null);
    const b = getCurrentLocation({ maximumAge: 300000 }).catch(() => null);
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    jest.advanceTimersByTime(20000);
    return Promise.all([a, b]);
  });

  it("times out when the native lookup never answers, then allows a new lookup", async () => {
    getCurrentPosition.mockImplementation(() => {});

    const pending = getCurrentLocation({ timeout: 5000 });
    jest.advanceTimersByTime(6000);
    await expect(pending).rejects.toMatchObject({ code: 3 });

    getCurrentPosition.mockImplementation((ok: Success) => ok(position));
    await expect(getCurrentLocation()).resolves.toMatchObject({
      latitude: 47.6,
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
  });
});
