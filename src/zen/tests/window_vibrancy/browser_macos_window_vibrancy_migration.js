/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const LEGACY_VIBRANCY_PREF = "widget.macos.sidebar-blend-mode.behind-window";
const WINDOW_VIBRANCY_PREF = "zen.widget.macos.window-vibrancy";

const { gZenUIMigration } = ChromeUtils.importESModule(
  "resource://gre/modules/ZenUIMigration.sys.mjs"
);

function clearVibrancyPrefs() {
  Services.prefs.clearUserPref(LEGACY_VIBRANCY_PREF);
  Services.prefs.clearUserPref(WINDOW_VIBRANCY_PREF);
}

registerCleanupFunction(clearVibrancyPrefs);

add_task(function test_disabled_legacy_vibrancy_is_migrated() {
  clearVibrancyPrefs();
  Services.prefs.setBoolPref(LEGACY_VIBRANCY_PREF, false);

  gZenUIMigration._migrateV7();

  Assert.ok(
    !Services.prefs.getBoolPref(WINDOW_VIBRANCY_PREF),
    "The replacement window vibrancy pref should preserve an explicit opt-out"
  );
});

add_task(function test_enabled_legacy_vibrancy_uses_the_new_default() {
  clearVibrancyPrefs();
  Services.prefs.setBoolPref(LEGACY_VIBRANCY_PREF, true);

  gZenUIMigration._migrateV7();

  Assert.ok(
    !Services.prefs.prefHasUserValue(WINDOW_VIBRANCY_PREF),
    "The migration should not create a redundant user pref"
  );
});

add_task(function test_invalid_legacy_vibrancy_type_is_ignored() {
  clearVibrancyPrefs();
  Services.prefs.setStringPref(LEGACY_VIBRANCY_PREF, "false");

  gZenUIMigration._migrateV7();

  Assert.ok(
    !Services.prefs.prefHasUserValue(WINDOW_VIBRANCY_PREF),
    "An invalid legacy pref must not abort migration or disable vibrancy"
  );
});
