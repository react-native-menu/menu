const {
	bundleCommand,
	startCommand,
} = require("@react-native/community-cli-plugin");

const project = (() => {
	const path = require("node:path");
	try {
		const { configureProjects } = require("react-native-test-app");

		return configureProjects({
			android: {
				sourceDir: path.join("example", "android"),
				manifestPath: path.join(__dirname, "example", "android"),
			},
			ios: {
				sourceDir: path.join("example", "ios"),
			},
		});
	} catch {
		return undefined;
	}
})();

module.exports = {
	// Prefer the app's Metro commands over the older copies registered by visionOS.
	commands: [bundleCommand, startCommand],
	dependencies: {
		// Help rn-cli find and autolink this library
		"@react-native-menu/menu": {
			root: __dirname,
		},
	},
	...(project ? { project } : undefined),
};
