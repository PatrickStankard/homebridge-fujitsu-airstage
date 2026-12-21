'use strict';

const assert = require('node:assert');
const { mock, test } = require('node:test');
const hap = require('hap-nodejs');
const MockHomebridge = require('../src/test/mock-homebridge');
const Platform = require('../src/platform');

const mockHomebridge = new MockHomebridge();

test('Platform#constructor configures classes using platform config', (context) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm'
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );

    assert.strictEqual(mockHomebridge.platform.log.success, mockHomebridge.platform.log.info);
    assert.strictEqual(platform.airstageCloudClient.email, platformConfig.email);
    assert.strictEqual(platform.airstageCloudClient.password, platformConfig.password);
    assert.strictEqual(platform.airstageCloudClient._apiClient.region, platformConfig.region);
    assert.strictEqual(platform.airstageCloudClient._apiClient.country, platformConfig.country);
    assert.strictEqual(platform.airstageCloudClient._apiClient.language, platformConfig.language);
    assert.strictEqual(platform.configManager.config, platformConfig);
    assert.strictEqual(platform.configManager.api, mockHomebridge.platform.api);
    assert.strictEqual(platform.accessoryManager.platform, platform);
    assert.strictEqual(mockHomebridge.platform.api.on.mock.calls.length, 1);
    assert.strictEqual(
        mockHomebridge.platform.api.on.mock.calls[0].arguments[0],
        'didFinishLaunching'
    );
    assert.strictEqual(
        mockHomebridge.platform.api.on.mock.calls[0].arguments[1].name,
        platform.discoverDevices.bind(platform).name
    );
});

test('Platform#configureAccessory pushes accessory to accessories', (context) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm'
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );

    platform.configureAccessory('foo');

    assert.strictEqual(platform.accessories.length, 1);
    assert.strictEqual(platform.accessories[0], 'foo');
});

test('Platform#discoverDevices when airstageCloudClient.refreshTokenOrAuthenticate returns error', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm'
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback('refreshTokenOrAuthenticate error');
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, 'refreshTokenOrAuthenticate error');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices updates platform config with access token', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm'
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            platform.airstageCloudClient._apiClient.accessToken = 'testAccessToken';
            platform.airstageCloudClient._apiClient.accessTokenExpiry = new Date('2022-01-01');
            platform.airstageCloudClient._apiClient.refreshToken = 'testRefreshToken';

            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {'metadata': {}, 'parameters': {}});
        }
    );

    // Mock configManager.saveTokens to verify correct values are saved
    let savedTokens = null;
    context.mock.method(
        platform.configManager,
        'saveTokens',
        (accessToken, accessTokenExpiry, refreshToken) => {
            savedTokens = {
                accessToken,
                accessTokenExpiry,
                refreshToken
            };
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);

        // Check that saveTokens was called with the correct values
        assert.ok(savedTokens, 'saveTokens should be called');
        assert.strictEqual(savedTokens.accessToken, 'testAccessToken');
        assert.strictEqual(savedTokens.accessTokenExpiry.toISOString(), '2022-01-01T00:00:00.000Z');
        assert.strictEqual(savedTokens.refreshToken, 'testRefreshToken');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableHeaterCooler is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'enableHeaterCooler': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Heater Cooler');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableHeaterCooler is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'enableHeaterCooler': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableThermostat is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableThermostat': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Thermostat');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableThermostat is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableThermostat': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableTemperature is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableTemperature': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Temperature');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableTemperature is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableTemperature': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableFan is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableFan': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Fan');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableFan is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableFan': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableVerticalAirflowDirection is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableVerticalAirflowDirection': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Vertical Airflow Direction');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableVerticalAirflowDirection is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableVerticalAirflowDirection': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableAutoFanSpeedSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableAutoFanSpeedSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Auto Fan Speed Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableAutoFanSpeedSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableAutoFanSpeedSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableDryModeSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableDryModeSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Dry Mode Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableDryModeSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableDryModeSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableEconomySwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableEconomySwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Economy Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableEconomySwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableEconomySwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableEnergySavingFanSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableEnergySavingFanSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Energy Saving Fan Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableEnergySavingFanSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableEnergySavingFanSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableFanModeSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableFanModeSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Fan Mode Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableFanModeSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableFanModeSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enableMinimumHeatModeSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableMinimumHeatModeSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Minimum Heat Mode Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableMinimumHeatModeSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableMinimumHeatModeSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices registers accessory when enablePowerfulSwitch is true', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enablePowerfulSwitch': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        const accessory = platform.accessories[0];
        assert.strictEqual(accessory.name, 'Test Device Powerful Switch');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enablePowerfulSwitch is false', (context, done) => {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enablePowerfulSwitch': false
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );

    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

function createCloudPlatformForOutdoorTemperature(context, enableOutdoorTemperature, hasOutdoorTemperatureResult) {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': true,
        'region': 'us',
        'country': 'United States',
        'language': 'en',
        'email': 'test@example.com',
        'password': 'test1234',
        'cloudPollingInterval': 30,
        'lanDevices': [],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableThermostat': false,
        'enableFan': false
    };

    if (enableOutdoorTemperature !== undefined) {
        platformConfig.enableOutdoorTemperature = enableOutdoorTemperature;
    }

    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );
    context.mock.method(
        platform.airstageCloudClient,
        'refreshTokenOrAuthenticate',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getUserMetadata',
        (callback) => {
            callback(null);
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'getDevices',
        (limit, callback) => {
            callback(null, {
                'metadata': {
                    'testDevice': {
                        'deviceName': 'Test Device'
                    }
                },
                'parameters': {
                    'testDevice': {
                        'iu_model': 'Fujitsu Mini Split'
                    }
                }
            });
        }
    );
    context.mock.method(
        platform.airstageCloudClient,
        'hasOutdoorTemperature',
        (deviceId, callback) => {
            callback(hasOutdoorTemperatureResult[0], hasOutdoorTemperatureResult[1]);
        }
    );

    return platform;
}

function createCachedOutdoorTemperatureAccessory() {
    return new mockHomebridge.platform.api.platformAccessory(
        'Test Device Outdoor Temperature',
        hap.uuid.generate('testDevice-outdoor-temperature')
    );
}

test('Platform#discoverDevices registers accessory when enableOutdoorTemperature is true and the unit reports it', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, true, [null, true]);

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        assert.strictEqual(platform.accessories[0].name, 'Test Device Outdoor Temperature');
        assert.strictEqual(platform.airstageCloudClient.hasOutdoorTemperature.mock.calls[0].arguments[0], 'testDevice');

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableOutdoorTemperature is true but the unit does not report it', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, true, [null, false]);
    const cachedAccessory = createCachedOutdoorTemperatureAccessory();
    platform.accessories = [cachedAccessory];

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);

        const unregisterCalls = mockHomebridge.platform.api.unregisterPlatformAccessories.mock.calls;
        assert.strictEqual(unregisterCalls.length, 1);
        assert.strictEqual(unregisterCalls[0].arguments[2][0], cachedAccessory);
        assert.strictEqual(mockHomebridge.platform.api.registerPlatformAccessories.mock.calls.length, 0);

        const infoMessages = mockHomebridge.platform.log.info.mock.calls.map(call => call.arguments[0]);
        assert.ok(infoMessages.includes('Not adding outdoor temperature accessory because the unit does not report it:'));
        assert.ok(infoMessages.includes('Not adding accessory because it is disabled in the config:'));
        // "disabled in the config" must only be logged for the disabled
        // thermostat and fan accessories, not for the outdoor temperature one
        const disabledCalls = mockHomebridge.platform.log.info.mock.calls.filter(
            call => call.arguments[0] === 'Not adding accessory because it is disabled in the config:'
        );
        assert.ok(disabledCalls.every(call => call.arguments[1].includes('Outdoor') === false));

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices keeps the cached accessory when checking outdoor temperature support fails', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, true, ['Request timeout', null]);
    const cachedAccessory = createCachedOutdoorTemperatureAccessory();
    platform.accessories = [cachedAccessory];

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(mockHomebridge.platform.api.unregisterPlatformAccessories.mock.calls.length, 0);
        assert.strictEqual(mockHomebridge.platform.api.updatePlatformAccessories.mock.calls.length, 1);
        assert.strictEqual(mockHomebridge.platform.api.updatePlatformAccessories.mock.calls[0].arguments[0][0], cachedAccessory);
        assert.strictEqual(platform.accessories.length, 1);
        assert.strictEqual(mockHomebridge.platform.log.warn.mock.calls.length, 1);
        assert.ok(mockHomebridge.platform.log.warn.mock.calls[0].arguments[0].includes('keeping the existing accessory'));

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not add a new accessory when checking outdoor temperature support fails', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, true, ['Request timeout', null]);

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);
        assert.strictEqual(mockHomebridge.platform.api.registerPlatformAccessories.mock.calls.length, 0);
        assert.strictEqual(mockHomebridge.platform.log.warn.mock.calls.length, 1);
        assert.ok(mockHomebridge.platform.log.warn.mock.calls[0].arguments[0].includes('not adding the accessory until the next restart'));

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableOutdoorTemperature is false', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, false, [null, true]);
    const cachedAccessory = createCachedOutdoorTemperatureAccessory();
    platform.accessories = [cachedAccessory];

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.airstageCloudClient.hasOutdoorTemperature.mock.calls.length, 0);
        assert.strictEqual(mockHomebridge.platform.api.unregisterPlatformAccessories.mock.calls.length, 1);
        assert.strictEqual(mockHomebridge.platform.api.unregisterPlatformAccessories.mock.calls[0].arguments[2][0], cachedAccessory);

        mockHomebridge.resetMocks();

        done();
    });
});

test('Platform#discoverDevices does not register accessory when enableOutdoorTemperature is missing (disabled by default)', (context, done) => {
    const platform = createCloudPlatformForOutdoorTemperature(context, undefined, [null, true]);

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);
        assert.strictEqual(platform.airstageCloudClient.hasOutdoorTemperature.mock.calls.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});

function createLanPlatformForOutdoorTemperature(context, outdoorTemperatureValue) {
    const platformConfig = {
        'platform': 'fujitsu-airstage',
        'enableCloudControl': false,
        'enableLanControl': true,
        'lanDevices': [
            {
                'displayName': 'Living room',
                'hostname': '1.2.3.4',
                'macAddress': 'c0:bf:be:6b:01:a7'
            }
        ],
        'lanTemperatureScale': 'C',
        'lanPollingInterval': 30,
        'lanPollingIntervalUnits': 'm',
        'enableThermostat': false,
        'enableFan': false,
        'enableOutdoorTemperature': true
    };
    const platform = new Platform(
        mockHomebridge.platform.log,
        platformConfig,
        mockHomebridge.platform.api,
        false
    );

    // Uses the real LAN client, with only the HTTP call mocked: like a real
    // unit, it only answers with the requested names it knows about
    context.mock.method(
        platform.airstageLanClient._apiClient,
        'postGetParam',
        (hostname, deviceId, deviceSubId, list, callback) => {
            const knownValues = {
                'iu_model': 'ASUH12KHTA',
                'iu_indoor_tmp': '7150'
            };
            const value = {};

            if (outdoorTemperatureValue !== undefined) {
                knownValues['iu_outdoor_tmp'] = outdoorTemperatureValue;
            }

            list.forEach(function(name) {
                if (name in knownValues) {
                    value[name] = knownValues[name];
                }
            });

            callback({'error': null, 'response': {'value': value, 'result': 'OK'}});
        }
    );

    return platform;
}

test('Platform#discoverDevices registers accessory for a LAN unit that reports the outdoor temperature', (context, done) => {
    const platform = createLanPlatformForOutdoorTemperature(context, '5800');

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 1);
        assert.strictEqual(platform.accessories[0].name, 'Living room Outdoor Temperature');
        assert.strictEqual(platform.accessories[0].context.airstageClient, platform.airstageLanClient);
        assert.strictEqual(platform.accessories[0].context.deviceId, 'C0BFBE6B01A7');

        platform.airstageLanClient.getOutdoorTemperature('C0BFBE6B01A7', 'C', (error, temperature) => {
            assert.strictEqual(error, null);
            assert.strictEqual(temperature, 8);

            mockHomebridge.resetMocks();

            done();
        });
    });
});

test('Platform#discoverDevices does not register accessory for a LAN unit that does not report the outdoor temperature', (context, done) => {
    const platform = createLanPlatformForOutdoorTemperature(context, undefined);

    platform.discoverDevices(function(error) {
        assert.strictEqual(error, null);
        assert.strictEqual(platform.accessories.length, 0);

        mockHomebridge.resetMocks();

        done();
    });
});
