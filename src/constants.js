'use strict';

// Accessory suffixes
module.exports.ACCESSORY_SUFFIX_HEATER_COOLER = 'heater-cooler';
module.exports.ACCESSORY_SUFFIX_THERMOSTAT = 'thermostat';
module.exports.ACCESSORY_SUFFIX_TEMPERATURE = 'temperature';
module.exports.ACCESSORY_SUFFIX_OUTDOOR_TEMPERATURE = 'outdoor-temperature';
module.exports.ACCESSORY_SUFFIX_FAN = 'fan';
// Deprecated: the VerticalSlatsAccessory was replaced by the
// VerticalAirflowDirectionAccessory
module.exports.ACCESSORY_SUFFIX_VERTICAL_SLATS = 'vertical-slats';
module.exports.ACCESSORY_SUFFIX_VERTICAL_AIRFLOW_DIRECTION = 'vertical-airflow-direction';
module.exports.ACCESSORY_SUFFIX_AUTO_FAN_SPEED_SWITCH = 'auto-fan-speed-switch';
module.exports.ACCESSORY_SUFFIX_DRY_MODE_SWITCH = 'dry-mode-switch';
module.exports.ACCESSORY_SUFFIX_ECONOMY_SWITCH = 'economy-switch';
module.exports.ACCESSORY_SUFFIX_ENERGY_SAVING_FAN_SWITCH = 'energy-saving-fan-switch';
module.exports.ACCESSORY_SUFFIX_FAN_MODE_SWITCH = 'fan-mode-switch';
module.exports.ACCESSORY_SUFFIX_MINIMUM_HEAT_MODE_SWITCH = 'minimum-heat-mode-switch';
module.exports.ACCESSORY_SUFFIX_POWERFUL_SWITCH = 'powerful-switch';

// Errors
// Returned by an accessory when the device reports a value it has no reading
// for yet. It is expected (not a failure), so it is logged at debug level.
module.exports.ERROR_NO_READING_AVAILABLE = 'No reading available yet';
