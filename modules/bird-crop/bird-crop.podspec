require "json"
package = JSON.parse(File.read(File.join(__dir__, "package.json")))
Pod::Spec.new do |s|
  s.name = "bird-crop"
  s.version = package["version"]
  s.summary = package["description"]
  s.homepage = "https://github.com/Trackzio-Mobile-Apps/Birdzy"
  s.license = package["license"]
  s.authors = { "Trackzio" => "dev@trackzio.com" }
  s.platforms = { :ios => "15.1" }
  s.source = { :git => s.homepage, :tag => s.version.to_s }
  s.source_files = "ios/**/*.{h,m,swift}"
  s.swift_version = "5.0"
  install_modules_dependencies(s)
end
