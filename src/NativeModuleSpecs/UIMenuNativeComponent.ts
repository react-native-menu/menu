import type { HostComponent, ViewProps } from "react-native";
import type { DirectEventHandler, Int32, WithDefault } from "@react-native-menu/menu/src/NativeModuleSpecs/codegenTypes";

const codegenNativeComponent: typeof import("react-native").codegenNativeComponent =
	// biome-ignore lint/suspicious/noReactNativeDeepImports: RN 0.75 only exports this function through this path.
	require("react-native/Libraries/Utilities/codegenNativeComponent").default;

/*
  Caution, those below are not just typescript types.
  Codegen is using them to create the corresponding C++ data types.

  Codegen doesn't play very well with reusing the same type within a type,
  OR with extending types in an interface, so for now we'll just keep some duplicate
  types here, to avoid issues while `pod install` takes place.
*/

type SubAction = {
	id?: string;
	title: string;
	titleColor?: Int32;
	subtitle?: string;
	state?: string;
	image?: string;
	imageColor?: Int32;
	displayInline?: boolean;
	attributes?: {
		destructive?: boolean;
		disabled?: boolean;
		hidden?: boolean;
	};
};
type MenuAction = {
	id?: string;
	title: string;
	titleColor?: Int32;
	subtitle?: string;
	state?: string;
	image?: string;
	imageColor?: Int32;
	displayInline?: boolean;
	preferredElementSize?: WithDefault<string, 'large'>;
	attributes?: {
		destructive?: boolean;
		disabled?: boolean;
		hidden?: boolean;
	};
	subactions?: Array<SubAction>;
};
export interface NativeProps extends ViewProps {
	onPressAction?: DirectEventHandler<{ event: string }>;
	onCloseMenu?: DirectEventHandler<{ event: string }>;
	onOpenMenu?: DirectEventHandler<{ event: string }>;
	actions: Array<MenuAction>;
	actionsHash: string; // just a workaround to make sure we don't have to manually compare MenuActions manually in C++ (since it's a struct and that's a pain)
	title?: string;
	themeVariant?: string;
	preferredMenuElementOrder?: string;
	isAnchoredToRight?: boolean;
	shouldOpenOnLongPress?: boolean;
	hitSlop: {
		top: Int32;
		bottom: Int32;
		left: Int32;
		right: Int32;
	};
}

export default codegenNativeComponent<NativeProps>(
	"MenuView",
) as HostComponent<NativeProps>;
