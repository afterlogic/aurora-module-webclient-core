# Vue desktop webclient

The desktop shell and common code live in `CoreWebclient/vue-desktop/app`.
Each module owns the code under its own `vue-desktop/features` and
`vue-desktop/styles` directories. The build assembles these into a temporary
`src` tree. Edit the module sources directly. The Vite development server
mirrors those changes for hot reload.

Build from a checkout containing the modules listed in `required-modules.json`.
From the Aurora installation root, `./builder.sh -t npm` installs dependencies
and `./builder.sh -t build-desktop` publishes assets to `static/vue-desktop`.
Set `VITE_WEBCLIENT_BACKEND_ORIGIN` and `VITE_API_PATH` when running
`npm run dev` against a backend on a different origin or installation path.
In production the PHP entry supplies the installation path at request time.

The release build includes the desktop client when the source modules are
available. A prebuilt client uses the installation's enabled modules from
AppData. PHP serves the existing interface if the desktop build is absent.

## Desktop rollout

The default value of `CoreWebclient.DesktopClient` is `legacy`. Set it to
`vue` in the CoreWebclient module configuration or call
`CoreWebclient.UpdateDesktopClientDefault` with `{"Client":"vue"}` as a
super administrator. The default applies to anonymous visits and users who
inherit the setting.

Call `CoreWebclient.UpdateDesktopClientPreference` with
`{"Client":"vue"}` or `{"Client":"legacy"}` for the current user.
Administrators can pass `UserId` for an account they administer.
Use `{"Client":"inherit"}` to restore the system default for that user.
The new interface is selected on the next page load.

Set `ShowUISwitcher` to `true` in the CoreWebclient module configuration to
show the desktop interface selector in Common settings. The default is
`false`. Users can choose Modern UI, Legacy UI, or System setting.
