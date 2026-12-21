'use strict';

const assert = require('node:assert');
const { mock, test } = require('node:test');
const OutdoorTemperatureAccessory = require('../../src/accessories/outdoor-temperature-accessory');
const MockHomebridge = require('../../src/test/mock-homebridge');
const airstage = require('../../src/airstage');
const constants = require('../../src/constants');

const mockHomebridge = new MockHomebridge();
const platformAccessory = new mockHomebridge.platform.api.platformAccessory(
    'test-name',
    'test-uuid'
);
platformAccessory.context.airstageClient = mockHomebridge.platform.airstageCloudClient;

function mockOutdoorTemperature(context, results) {
    const queue = [...results];

    context.mock.method(
        platformAccessory.context.airstageClient,
        'getOutdoorTemperature',
        (deviceId, temperatureScale, callback) => {
            assert.strictEqual(temperatureScale, airstage.constants.TEMPERATURE_SCALE_CELSIUS);

            const [error, value] = queue.length > 1 ? queue.shift() : queue[0];

            callback(error, value);
        }
    );
}

test('OutdoorTemperatureAccessory#constructor registers accessory', (context) => {
    context.mock.method(
        platformAccessory,
        'getService'
    );
    new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    assert.strictEqual(platformAccessory.getService.mock.calls.length, 2);
    assert.strictEqual(
        platformAccessory.getService.mock.calls[0].arguments[0],
        mockHomebridge.platform.Service.AccessoryInformation
    );
    assert.strictEqual(
        platformAccessory.getService.mock.calls[1].arguments[0],
        mockHomebridge.platform.Service.TemperatureSensor
    );

    mockHomebridge.resetMocks();
});

test('OutdoorTemperatureAccessory#constructor configures event listeners', (context) => {
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    const getCharacteristicCalls = mockHomebridge.service.getCharacteristic.mock.calls;
    assert.strictEqual(getCharacteristicCalls.length, 4);
    assert.strictEqual(getCharacteristicCalls[0].arguments[0], mockHomebridge.platform.Characteristic.CurrentTemperature);
    assert.strictEqual(getCharacteristicCalls[1].arguments[0], mockHomebridge.platform.Characteristic.StatusActive);
    assert.strictEqual(getCharacteristicCalls[2].arguments[0], mockHomebridge.platform.Characteristic.StatusFault);
    assert.strictEqual(getCharacteristicCalls[3].arguments[0], mockHomebridge.platform.Characteristic.Name);

    // Read-only: only "get" listeners
    const onCalls = mockHomebridge.characteristic.on.mock.calls;
    assert.strictEqual(onCalls.length, 4);
    onCalls.forEach(function(call) {
        assert.strictEqual(call.arguments[0], 'get');
    });
    assert.strictEqual(
        onCalls[0].arguments[1].name,
        outdoorTemperatureAccessory.getCurrentTemperature.bind(outdoorTemperatureAccessory).name
    );
    assert.strictEqual(
        onCalls[1].arguments[1].name,
        outdoorTemperatureAccessory.getStatusActive.bind(outdoorTemperatureAccessory).name
    );
    assert.strictEqual(
        onCalls[2].arguments[1].name,
        outdoorTemperatureAccessory.getStatusFault.bind(outdoorTemperatureAccessory).name
    );
    assert.strictEqual(
        onCalls[3].arguments[1].name,
        outdoorTemperatureAccessory.getName.bind(outdoorTemperatureAccessory).name
    );

    assert.deepStrictEqual(
        outdoorTemperatureAccessory.dynamicServiceCharacteristics,
        [
            mockHomebridge.platform.Characteristic.CurrentTemperature,
            mockHomebridge.platform.Characteristic.StatusActive,
            mockHomebridge.platform.Characteristic.StatusFault
        ]
    );

    mockHomebridge.resetMocks();
});

test('OutdoorTemperatureAccessory#getCurrentTemperature when getOutdoorTemperature returns error', (context, done) => {
    mockOutdoorTemperature(context, [['getOutdoorTemperature error', null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
        assert.strictEqual(error, 'getOutdoorTemperature error');
        assert.strictEqual(value, null);
        assert.strictEqual(mockHomebridge.platform.log.error.mock.calls.length, 1);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getCurrentTemperature when getOutdoorTemperature returns 8', (context, done) => {
    mockOutdoorTemperature(context, [[null, 8]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, 8);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getCurrentTemperature when getOutdoorTemperature returns a negative value', (context, done) => {
    mockOutdoorTemperature(context, [[null, -15.5]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, -15.5);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getCurrentTemperature with no reading yet returns "no reading" error, logged at debug', (context, done) => {
    mockOutdoorTemperature(context, [[null, null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
        assert.strictEqual(error, constants.ERROR_NO_READING_AVAILABLE);
        assert.strictEqual(value, null);
        assert.strictEqual(mockHomebridge.platform.log.error.mock.calls.length, 0);
        const debugMessages = mockHomebridge.platform.log.debug.mock.calls.map(call => call.arguments[0]);
        assert.ok(debugMessages.some(message => message.includes('no previous value to return')));

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getCurrentTemperature with no reading after a reading returns the last value', (context, done) => {
    mockOutdoorTemperature(context, [[null, 8], [null, null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, 8);

        outdoorTemperatureAccessory.getCurrentTemperature(function(error, value) {
            assert.strictEqual(error, null);
            assert.strictEqual(value, 8);
            assert.strictEqual(mockHomebridge.platform.log.error.mock.calls.length, 0);
            const debugMessages = mockHomebridge.platform.log.debug.mock.calls.map(call => call.arguments[0]);
            assert.ok(debugMessages.some(message => message.includes('returning last known value: 8')));

            mockHomebridge.resetMocks();

            done();
        });
    });
});

test('OutdoorTemperatureAccessory#getStatusActive when getOutdoorTemperature returns error', (context, done) => {
    mockOutdoorTemperature(context, [['getOutdoorTemperature error', null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusActive(function(error, value) {
        assert.strictEqual(error, 'getOutdoorTemperature error');
        assert.strictEqual(value, null);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getStatusActive when getOutdoorTemperature returns a reading', (context, done) => {
    mockOutdoorTemperature(context, [[null, 8]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusActive(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, true);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getStatusActive when getOutdoorTemperature returns no reading', (context, done) => {
    mockOutdoorTemperature(context, [[null, null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusActive(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, false);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getStatusFault when getOutdoorTemperature returns error', (context, done) => {
    mockOutdoorTemperature(context, [['getOutdoorTemperature error', null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusFault(function(error, value) {
        assert.strictEqual(error, 'getOutdoorTemperature error');
        assert.strictEqual(value, null);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getStatusFault when getOutdoorTemperature returns a reading', (context, done) => {
    mockOutdoorTemperature(context, [[null, 8]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusFault(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, mockHomebridge.platform.Characteristic.StatusFault.NO_FAULT);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getStatusFault when getOutdoorTemperature returns no reading', (context, done) => {
    mockOutdoorTemperature(context, [[null, null]]);
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getStatusFault(function(error, value) {
        assert.strictEqual(error, null);
        assert.strictEqual(value, mockHomebridge.platform.Characteristic.StatusFault.GENERAL_FAULT);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getName when getName returns error', (context, done) => {
    context.mock.method(
        platformAccessory.context.airstageClient,
        'getName',
        (deviceId, callback) => {
            callback('getName error', null);
        }
    );
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getName(function(error, name) {
        assert.strictEqual(error, 'getName error');
        assert.strictEqual(name, null);

        mockHomebridge.resetMocks();

        done();
    });
});

test('OutdoorTemperatureAccessory#getName when getName returns name', (context, done) => {
    context.mock.method(
        platformAccessory.context.airstageClient,
        'getName',
        (deviceId, callback) => {
            callback(null, 'Living room');
        }
    );
    const outdoorTemperatureAccessory = new OutdoorTemperatureAccessory(
        mockHomebridge.platform,
        platformAccessory
    );

    outdoorTemperatureAccessory.getName(function(error, name) {
        assert.strictEqual(error, null);
        assert.strictEqual(name, 'Living room Outdoor Temperature');

        mockHomebridge.resetMocks();

        done();
    });
});
