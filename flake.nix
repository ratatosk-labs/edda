{
  description = "edda - the ratatosk website and docs";

  inputs.nixpkgs.url = "github:nixos/nixpkgs/nixos-26.11";

  outputs =
    { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      # the built site: plain files, served by anything
      packages = forAllSystems (pkgs: {
        default = pkgs.stdenvNoCC.mkDerivation (finalAttrs: {
          pname = "edda";
          version = self.shortRev or self.dirtyShortRev or "dev";
          src = self;
          nativeBuildInputs = [
            pkgs.nodejs
            pkgs.pnpm
            pkgs.pnpmConfigHook
          ];
          pnpmDeps = pkgs.fetchPnpmDeps {
            inherit (finalAttrs) pname version src;
            fetcherVersion = 5;
            hash = "sha256-8MWpklif82B9sv2wRSPSAIpQVJ7CvES24/HdBBvH13o=";
          };
          buildPhase = ''
            runHook preBuild
            pnpm build
            runHook postBuild
          '';
          installPhase = ''
            runHook preInstall
            cp -r build $out
            runHook postInstall
          '';
          meta.license = nixpkgs.lib.licenses.gpl3Only;
        });
      });

      # nginx on a local port, for a tunnel or proxy in front
      nixosModules.default =
        {
          config,
          lib,
          pkgs,
          ...
        }:
        let
          cfg = config.services.edda;
        in
        {
          options.services.edda = {
            enable = lib.mkEnableOption "the edda website";
            package = lib.mkOption {
              type = lib.types.package;
              default = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
              description = "The built site.";
            };
            port = lib.mkOption {
              type = lib.types.port;
              default = 8081;
              description = "Port nginx listens on, on 127.0.0.1.";
            };
            hostName = lib.mkOption {
              type = lib.types.str;
              default = "ratatosk.tv";
              description = "The site's host; other hosts (www.) are redirected to it.";
            };
          };

          config = lib.mkIf cfg.enable {
            services.nginx = {
              enable = true;
              recommendedGzipSettings = true;
              recommendedOptimisation = true;
              # behind a tunnel: no TLS here, and no version in headers
              serverTokens = false;
              # vite's hashed files never change; an empty value sends no header
              appendHttpConfig = ''
                map $uri $edda_cache_control {
                  ~^/_app/immutable/ "public, max-age=31536000, immutable";
                  default "";
                }
              '';
              virtualHosts.${cfg.hostName} = {
                listen = [
                  {
                    addr = "127.0.0.1";
                    inherit (cfg) port;
                  }
                ];
                root = cfg.package;
                extraConfig = ''
                  # one address: https, no www, no trailing slash (Cloudflare sets X-Forwarded-Proto)
                  if ($host != ${cfg.hostName}) { return 301 https://${cfg.hostName}$request_uri; }
                  if ($http_x_forwarded_proto = http) { return 301 https://${cfg.hostName}$request_uri; }
                  absolute_redirect off; # relative Locations: this nginx only sees http on its own port
                  rewrite ^(.+)/$ $1 permanent;
                  add_header Strict-Transport-Security "max-age=31536000" always;
                  add_header Cache-Control $edda_cache_control;
                  add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
                  add_header X-Content-Type-Options nosniff always;
                  add_header Referrer-Policy strict-origin-when-cross-origin always;
                  error_page 404 /404.html;
                '';
                locations = {
                  "/".tryFiles = "$uri $uri.html $uri/index.html =404";
                  "= /docs".return = "301 /docs/introduction";
                };
              };
            };
          };
        };

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.nodejs
            pkgs.pnpm
            pkgs.just
          ];
        };
      });

      formatter = forAllSystems (pkgs: pkgs.nixfmt);
    };
}
