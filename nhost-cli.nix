{ stdenvNoCC, fetchurl }:
let
  version = "1.54.2";
  releases = {
    x86_64-linux = [ "linux-amd64" "894b01ffda15b55614720f91ea609262b4fd36c3399cf6c7481ad7bf86384b89" ];
    aarch64-linux = [ "linux-arm64" "8e65a761c6882a483b783faa51e776525953e0d7827720864c2c3b0940e1c93a" ];
    x86_64-darwin = [ "darwin-amd64" "cc3a50574466ec0dfd689228e17b58b1c142d1f32464e244767a942e35f4ee92" ];
    aarch64-darwin = [ "darwin-arm64" "7a6a593529440fa85a380d912b4db529d270cd83f6075ee61215bdde4fa50e68" ];
  };
  release = releases.${stdenvNoCC.hostPlatform.system};
in
stdenvNoCC.mkDerivation {
  pname = "nhost-cli";
  inherit version;
  src = fetchurl {
    url = "https://github.com/nhost/nhost/releases/download/cli%40${version}/cli-${version}-${builtins.head release}.tar.gz";
    sha256 = builtins.elemAt release 1;
  };
  sourceRoot = ".";
  installPhase = ''install -Dm755 cli "$out/bin/nhost"'';
}
