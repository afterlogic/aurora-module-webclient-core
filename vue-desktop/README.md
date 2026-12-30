# Vue desktop webclient

The desktop shell and common code live in `CoreWebclient/vue-desktop/app`.
Each module owns the code under its own `vue-desktop/features` and
`vue-desktop/styles` directories. The build assembles these into a temporary
`src` tree. Edit the module sources directly. The Vite development server
mirrors those changes for hot reload.

The build uses the Next sources available in the checkout. To add a module,
place a TypeScript file under its `vue-desktop/entry` directory and default-export
an object that `satisfies DesktopModule` (from `@/commons/desktopModules`).
Use `routes` to supply main-window routes and `newTabRoutes` for message-window
routes. Registration functions can use AppData to check whether their features
are enabled. Entry filenames must be unique across modules and are loaded in
filename order. A module that contributes settings tabs can expose
`settingsTabs` on its entry. Its `order` value breaks ties for tabs without an
explicit backend tab order. Mail and Files discover their integration through
the entries available in the build.

To load global styles, add a Less file under the same entry directory and import
the module stylesheet using `@/assets/styles/features/…`. The build includes
these Less files in filename order after the core styles so they share the core
mixins and theme. Use unique filenames and a numeric prefix when the cascade
depends on order.

An import under `@/features/` or `@/assets/styles/features/` requires the
referenced Next source to be installed. The assembler reports the
consumer and the missing import. The Mail composer, for example, requires the
Next styles from EditorSummernoteWebclient.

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
