import {
	codegenNativeCommands,
	findNodeHandle,
	type HostComponent,
	requireNativeComponent,
	UIManager,
} from "react-native";
import type { MenuComponentRef, NativeMenuComponentProps } from "./types";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";
import { useHitSlopPress } from "./useHitSlopPress";

const NativeMenuComponent = requireNativeComponent(
	"MenuView",
) as HostComponent<NativeMenuComponentProps>;

type RefT = React.ElementRef<typeof NativeMenuComponent>;

const Commands = codegenNativeCommands<{
	show: (viewRef: RefT) => void;
}>({
	supportedCommands: ["show"],
});

const MenuComponent = forwardRef<MenuComponentRef, NativeMenuComponentProps>(
	(props, ref) => {
		const nativeRef = useRef(null);

		const show = useCallback(() => {
			if (nativeRef.current) {
				// biome-ignore lint/suspicious/noExplicitAny: React Native runtime flags like nativeFabricUIManager are not in TypeScript types. Using `any` here is intentional and safe.
				const isFabric = !!(global as any).nativeFabricUIManager;

				if (isFabric) {
					Commands.show(nativeRef.current);
				} else {
					const node = findNodeHandle(nativeRef.current);
					const config = UIManager.getViewManagerConfig("MenuView") as {
						Commands?: { show?: number };
					} | null;
					const command = config?.Commands?.show;

					if (node != null && command != null) {
						UIManager.dispatchViewManagerCommand(node, command, []);
					}
				}
			}
		}, []);

		useImperativeHandle(ref, () => ({ show }), [show]);

		const hitSlopPress = useHitSlopPress({
			hitSlop: props.hitSlop,
			shouldOpenOnLongPress: props.shouldOpenOnLongPress,
			onOpen: show,
		});

		return <NativeMenuComponent {...props} {...hitSlopPress} ref={nativeRef} />;
	},
);

export default MenuComponent;
