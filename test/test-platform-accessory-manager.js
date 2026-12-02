'use strict';

const assert = require('node:assert');
const { mock, test } = require('node:test');
const hap = require('hap-nodejs');
const MockHomebridge = require('../src/test/mock-homebridge');
const PlatformAccessoryManager = require('../src/platform-accessory-manager');
const airstage = require('../src/airstage');
const settings = require('../src/settings');

const mockHomebridge = new MockHomebridge();
const platformAccessoryManager = new PlatformAccessoryManager(
    mockHomebridge.platform
);

const deviceId = '1234';
const deviceName = 'Test Device';
const deviceModel = 'Test Model';

test('PlatformAccessoryManager#registerHeaterCoolerAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-heater-cooler'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Heater Cooler',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerHeaterCoolerAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Heater Cooler');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerHeaterCoolerAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerHeaterCoolerAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Heater Cooler');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerThermostatAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-thermostat'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Thermostat',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerThermostatAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Thermostat');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerThermostatAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerThermostatAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Thermostat');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerTemperatureAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-temperature'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Temperature',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerTemperatureAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Temperature');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerTemperatureAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerTemperatureAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Temperature');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerFanAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-fan'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Fan',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerFanAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Fan');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerFanAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerFanAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Fan');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerVerticalAirflowDirectionAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-vertical-airflow-direction'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Vertical Airflow Direction',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerVerticalAirflowDirectionAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Vertical Airflow Direction');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerVerticalAirflowDirectionAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerVerticalAirflowDirectionAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Vertical Airflow Direction');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerAutoFanSpeedSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-auto-fan-speed-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Auto Fan Speed Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerAutoFanSpeedSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Auto Fan Speed Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerAutoFanSpeedSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerAutoFanSpeedSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Auto Fan Speed Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerDryModeSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-dry-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Dry Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerDryModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Dry Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerDryModeSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerDryModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Dry Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerEconomySwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-economy-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Economy Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerEconomySwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Economy Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerEconomySwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerEconomySwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Economy Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerEnergySavingFanSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-energy-saving-fan-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Energy Saving Fan Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerEnergySavingFanSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Energy Saving Fan Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerEnergySavingFanSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerEnergySavingFanSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Energy Saving Fan Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerFanModeSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-fan-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Fan Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerFanModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Fan Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerFanModeSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerFanModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Fan Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerMinimumHeatModeSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-minimum-heat-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Minimum Heat Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerMinimumHeatModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Minimum Heat Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerMinimumHeatModeSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerMinimumHeatModeSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Minimum Heat Mode Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerPowerfulSwitchAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-powerful-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Powerful Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerPowerfulSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Powerful Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerPowerfulSwitchAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerPowerfulSwitchAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Powerful Switch');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterHeaterCoolerAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-heater-cooler'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Heater Cooler',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterHeaterCoolerAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterThermostatAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-thermostat'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Thermostat',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterThermostatAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterTemperatureAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-temperature'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Temperature',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterTemperatureAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterFanAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-fan'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Fan',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterFanAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterVerticalSlatsAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-vertical-slats'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Vertical Slats',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterVerticalSlatsAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterVerticalAirflowDirectionAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-vertical-airflow-direction'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Vertical Airflow Direction',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterVerticalAirflowDirectionAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterDryModeSwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-dry-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Dry Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterDryModeSwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterEconomySwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-economy-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Economy Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterEconomySwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterEnergySavingFanSwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-energy-saving-fan-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Energy Saving Fan Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterEnergySavingFanSwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterFanModeSwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-fan-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Fan Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterFanModeSwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterMinimumHeatModeSwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-minimum-heat-mode-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Minimum Heat Mode Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterMinimumHeatModeSwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterPowerfulSwitchAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-powerful-switch'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Powerful Switch',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterPowerfulSwitchAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerOutdoorTemperatureAccessory registers existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-outdoor-temperature'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Outdoor Temperature',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.registerOutdoorTemperatureAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.updatePlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[0][0];
    assert.strictEqual(mockPlatformAccessory, existingPlatformAccessory);
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Outdoor Temperature');
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#registerOutdoorTemperatureAccessory registers new accessory', (context) => {
    platformAccessoryManager.registerOutdoorTemperatureAccessory(deviceId, deviceName, deviceModel);

    const mockedMethod = mockHomebridge.platform.api.registerPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    const mockPlatformAccessory = mockedMethod.calls[0].arguments[2][0];
    assert.strictEqual(mockPlatformAccessory.name, 'Test Device Outdoor Temperature');
    assert.strictEqual(
        mockPlatformAccessory.UUID,
        hap.uuid.generate(deviceId + '-outdoor-temperature')
    );
    assert.strictEqual(mockPlatformAccessory.context.airstageClient, mockHomebridge.platform.airstageCloudClient);
    assert.strictEqual(mockPlatformAccessory.context.deviceId, deviceId);
    assert.strictEqual(mockPlatformAccessory.context.model, deviceModel);
    assert.strictEqual(mockHomebridge.platform.accessories.length, 1);
    assert.strictEqual(mockHomebridge.platform.accessories[0], mockPlatformAccessory);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterOutdoorTemperatureAccessory unregisters existing accessory', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-outdoor-temperature'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Outdoor Temperature',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterOutdoorTemperatureAccessory(deviceId, deviceName);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], settings.PLUGIN_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[1], settings.PLATFORM_NAME);
    assert.strictEqual(mockedMethod.calls[0].arguments[2][0], existingPlatformAccessory);
    assert.strictEqual(mockHomebridge.platform.log.info.mock.calls.length, 2);
    assert.strictEqual(
        mockHomebridge.platform.log.info.mock.calls[0].arguments[0],
        'Not adding accessory because it is disabled in the config:'
    );

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#unregisterOutdoorTemperatureAccessory without logging unregisters existing accessory silently', (context) => {
    const existingUuid = hap.uuid.generate(
        deviceId + '-outdoor-temperature'
    );
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Outdoor Temperature',
        existingUuid
    );
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    platformAccessoryManager.unregisterOutdoorTemperatureAccessory(deviceId, deviceName, false);

    const mockedMethod = mockHomebridge.platform.api.unregisterPlatformAccessories.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[2][0], existingPlatformAccessory);
    assert.strictEqual(mockHomebridge.platform.log.info.mock.calls.length, 0);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#hasOutdoorTemperatureAccessory returns whether the accessory exists', (context) => {
    assert.strictEqual(platformAccessoryManager.hasOutdoorTemperatureAccessory(deviceId), false);

    mockHomebridge.platform.accessories = [
        new mockHomebridge.platform.api.platformAccessory(
            'Test Device Outdoor Temperature',
            hap.uuid.generate(deviceId + '-outdoor-temperature')
        )
    ];

    assert.strictEqual(platformAccessoryManager.hasOutdoorTemperatureAccessory(deviceId), true);

    mockHomebridge.resetMocks();
});

function createRefreshableService(getResults) {
    const characteristics = new Map();
    const service = {
        'getCharacteristic': mock.fn((characteristicClass) => {
            if (characteristics.has(characteristicClass) === false) {
                const result = getResults.get(characteristicClass) || [null, 1];

                characteristics.set(characteristicClass, {
                    'emit': mock.fn((event, callback) => {
                        callback(result[0], result[1]);
                    }),
                    'sendEventNotification': mock.fn(() => {})
                });
            }

            return characteristics.get(characteristicClass);
        })
    };

    return { service, characteristics };
}

test('PlatformAccessoryManager#refreshOutdoorTemperatureAccessoryCharacteristics returns false without accessory', (context) => {
    assert.strictEqual(
        platformAccessoryManager.refreshOutdoorTemperatureAccessoryCharacteristics(deviceId),
        false
    );

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#refreshOutdoorTemperatureAccessoryCharacteristics refreshes sensor characteristics', (context) => {
    const { service, characteristics } = createRefreshableService(new Map());
    const existingPlatformAccessory = new mockHomebridge.platform.api.platformAccessory(
        'Test Device Outdoor Temperature',
        hap.uuid.generate(deviceId + '-outdoor-temperature')
    );
    existingPlatformAccessory.services = [service];
    mockHomebridge.platform.accessories = [existingPlatformAccessory];

    const result = platformAccessoryManager.refreshOutdoorTemperatureAccessoryCharacteristics(deviceId);

    assert.strictEqual(result, true);
    assert.deepStrictEqual(
        [...characteristics.keys()],
        [
            hap.Characteristic.CurrentTemperature,
            hap.Characteristic.StatusActive,
            hap.Characteristic.StatusFault
        ]
    );
    characteristics.forEach(function(characteristic) {
        assert.strictEqual(characteristic.sendEventNotification.mock.calls.length, 1);
    });

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#refreshAllAccessoryCharacteristics refreshes the outdoor temperature accessory', (context) => {
    context.mock.method(
        platformAccessoryManager,
        'refreshOutdoorTemperatureAccessoryCharacteristics',
        () => true
    );

    platformAccessoryManager.refreshAllAccessoryCharacteristics(deviceId);

    const mockedMethod = platformAccessoryManager.refreshOutdoorTemperatureAccessoryCharacteristics.mock;
    assert.strictEqual(mockedMethod.calls.length, 1);
    assert.strictEqual(mockedMethod.calls[0].arguments[0], deviceId);

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#refreshServiceCharacteristics logs "no reading" at debug level, not as an error', (context) => {
    const { service, characteristics } = createRefreshableService(new Map([
        [hap.Characteristic.CurrentTemperature, ['No reading available yet', null]]
    ]));

    platformAccessoryManager.refreshServiceCharacteristics(
        service,
        [hap.Characteristic.CurrentTemperature]
    );

    const characteristic = characteristics.get(hap.Characteristic.CurrentTemperature);
    assert.strictEqual(characteristic.sendEventNotification.mock.calls.length, 0);
    assert.strictEqual(mockHomebridge.platform.log.error.mock.calls.length, 0);
    const debugMessages = mockHomebridge.platform.log.debug.mock.calls.map(call => call.arguments[0]);
    assert.ok(debugMessages.some(message => message.endsWith('skipped: No reading available yet')));

    mockHomebridge.resetMocks();
});

test('PlatformAccessoryManager#refreshServiceCharacteristics still logs other errors as errors', (context) => {
    const { service, characteristics } = createRefreshableService(new Map([
        [hap.Characteristic.CurrentTemperature, ['Request timeout', null]]
    ]));

    platformAccessoryManager.refreshServiceCharacteristics(
        service,
        [hap.Characteristic.CurrentTemperature]
    );

    const characteristic = characteristics.get(hap.Characteristic.CurrentTemperature);
    assert.strictEqual(characteristic.sendEventNotification.mock.calls.length, 0);
    assert.strictEqual(mockHomebridge.platform.log.error.mock.calls.length, 1);
    assert.ok(
        mockHomebridge.platform.log.error.mock.calls[0].arguments[0].endsWith('failed with error: Request timeout')
    );

    mockHomebridge.resetMocks();
});
