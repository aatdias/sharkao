const { withAppBuildGradle } = require('@expo/config-plugins');

// Fix: RN 0.81.x removed 'enableBundleCompression' from the ReactExtension.
// The EAS build template still generates it, causing a Gradle error.
module.exports = function withFixBuildGradle(config) {
    return withAppBuildGradle(config, (config) => {
        config.modResults.contents = config.modResults.contents.replace(
            /\s*enableBundleCompression\s*=\s*(true|false)/g,
            ''
        );
        return config;
    });
};
