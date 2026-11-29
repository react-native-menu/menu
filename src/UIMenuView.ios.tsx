import type * as React from "react";
import { forwardRef, useImperativeHandle, useRef } from "react";
import UIMenuNativeComponent from "./NativeModuleSpecs/UIMenuNativeComponent";
import type { MenuComponentRef } from "./types";

type NativeProps = Omit<
	React.ComponentProps<typeof UIMenuNativeComponent>,
	"ref"
>;

type NativeRef = React.ComponentRef<typeof UIMenuNativeComponent>;

const show = () => {
	if (__DEV__) {
		console.warn(
			"MenuView: show() is only supported on Android and does nothing on iOS.",
		);
	}
};

const MenuComponent = forwardRef<MenuComponentRef, NativeProps>(
	(props, ref) => {
		const nativeRef = useRef<NativeRef>(null);

		useImperativeHandle(
			ref,
			() => Object.assign(nativeRef.current as NativeRef, { show }),
			[],
		);

		return <UIMenuNativeComponent {...props} ref={nativeRef} />;
	},
);

export default MenuComponent;
