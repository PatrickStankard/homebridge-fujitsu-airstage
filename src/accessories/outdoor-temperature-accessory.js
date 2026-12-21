'use strict';

const Accessory = require('./accessory');
const airstage = require('./../airstage');
const constants = require('./../constants');

class OutdoorTemperatureAccessory extends Accessory {

    constructor(platform, accessory) {
        super(platform, accessory);

        // Last reading seen since Homebridge started, returned (marked as
        // inactive) while the unit has no reading
        this._lastOutdoorTemperature = null;

        this.service = (
            this.accessory.getService(this.Service.TemperatureSensor) ||
            this.accessory.addService(this.Service.TemperatureSensor)
        );

        this.dynamicServiceCharacteristics.push(this.Characteristic.CurrentTemperature);
        this.service.getCharacteristic(this.Characteristic.CurrentTemperature)
            .on('get', this.getCurrentTemperature.bind(this));

        this.dynamicServiceCharacteristics.push(this.Characteristic.StatusActive);
        this.service.getCharacteristic(this.Characteristic.StatusActive)
            .on('get', this.getStatusActive.bind(this));

        this.dynamicServiceCharacteristics.push(this.Characteristic.StatusFault);
        this.service.getCharacteristic(this.Characteristic.StatusFault)
            .on('get', this.getStatusFault.bind(this));

        this.service.getCharacteristic(this.Characteristic.Name)
            .on('get', this.getName.bind(this));
    }

    getCurrentTemperature(callback) {
        const methodName = this.getCurrentTemperature.name;

        this._logMethodCall(methodName);

        this.airstageClient.getOutdoorTemperature(
            this.deviceId,
            airstage.constants.TEMPERATURE_SCALE_CELSIUS,
            (function(error, outdoorTemperature) {
                if (error) {
                    this._logMethodCallResult(methodName, error);

                    return callback(error, null);
                }

                if (outdoorTemperature !== null) {
                    this._lastOutdoorTemperature = outdoorTemperature;

                    this._logMethodCallResult(methodName, null, outdoorTemperature);

                    return callback(null, outdoorTemperature);
                }

                if (this._lastOutdoorTemperature !== null) {
                    this._logNoReading(
                        methodName,
                        'returning last known value: ' + this._lastOutdoorTemperature
                    );

                    return callback(null, this._lastOutdoorTemperature);
                }

                // Nothing to show yet: HomeKit displays "No Response" rather
                // than a made-up value that could trigger automations
                this._logNoReading(methodName, 'no previous value to return');

                callback(constants.ERROR_NO_READING_AVAILABLE, null);
            }).bind(this)
        );
    }

    getStatusActive(callback) {
        const methodName = this.getStatusActive.name;

        this._logMethodCall(methodName);

        this.airstageClient.getOutdoorTemperature(
            this.deviceId,
            airstage.constants.TEMPERATURE_SCALE_CELSIUS,
            (function(error, outdoorTemperature) {
                if (error) {
                    this._logMethodCallResult(methodName, error);

                    return callback(error, null);
                }

                const value = (outdoorTemperature !== null);

                this._logMethodCallResult(methodName, null, value);

                callback(null, value);
            }).bind(this)
        );
    }

    getStatusFault(callback) {
        const methodName = this.getStatusFault.name;

        this._logMethodCall(methodName);

        this.airstageClient.getOutdoorTemperature(
            this.deviceId,
            airstage.constants.TEMPERATURE_SCALE_CELSIUS,
            (function(error, outdoorTemperature) {
                if (error) {
                    this._logMethodCallResult(methodName, error);

                    return callback(error, null);
                }

                let value = this.Characteristic.StatusFault.NO_FAULT;

                if (outdoorTemperature === null) {
                    value = this.Characteristic.StatusFault.GENERAL_FAULT;
                }

                this._logMethodCallResult(methodName, null, value);

                callback(null, value);
            }).bind(this)
        );
    }

    getName(callback) {
        const methodName = this.getName.name;

        this._logMethodCall(methodName);

        this.airstageClient.getName(
            this.deviceId,
            (function(error, name) {
                if (error) {
                    this._logMethodCallResult(methodName, error);

                    return callback(error, null);
                }

                const value = name + ' Outdoor Temperature';

                this._logMethodCallResult(methodName, null, value);

                callback(null, value);
            }).bind(this)
        );
    }

    // "No reading right now" is expected (e.g. right after a restart), not a
    // failure, so it is logged at debug level rather than as an error
    _logNoReading(methodName, detail) {
        this.platform.log.debug(
            '[' + this.constructor.name + '] call to ' + methodName +
            ': the unit has no outdoor temperature reading right now, ' + detail
        );
    }
}

module.exports = OutdoorTemperatureAccessory;
