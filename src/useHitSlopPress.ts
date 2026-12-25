import { useEffect, useRef } from "react";
import type {
	GestureResponderEvent,
	LayoutChangeEvent,
	ViewProps,
} from "react-native";
import type { NativeMenuComponentProps } from "./types";

// The values React Native's Pressable uses
const LONG_PRESS_DELAY_MS = 500;
const MOVE_THRESHOLD = 10;

type Handlers = Pick<
	ViewProps,
	| "onLayout"
	| "onStartShouldSetResponder"
	| "onResponderGrant"
	| "onResponderMove"
	| "onResponderRelease"
	| "onResponderTerminate"
>;

type Options = {
	hitSlop: NativeMenuComponentProps["hitSlop"];
	shouldOpenOnLongPress?: boolean;
	onOpen: () => void;
};

/**
 * Opens the menu for presses that start in its `hitSlop`, outside its bounds.
 *
 * Android only sends a view the touches inside its bounds, so the native view never sees these.
 * React Native's own hit testing does account for `hitSlop`. Presses inside the bounds are left
 * to the native view.
 */
export function useHitSlopPress({
	hitSlop,
	shouldOpenOnLongPress = false,
	onOpen,
}: Options): Handlers | undefined {
	const size = useRef({ width: 0, height: 0 });
	const start = useRef<{ x: number; y: number } | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const cancel = () => {
		clearTimeout(timer.current);
		start.current = null;
	};

	useEffect(() => () => clearTimeout(timer.current), []);

	if (
		!hitSlop ||
		!(hitSlop.top || hitSlop.bottom || hitSlop.left || hitSlop.right)
	) {
		return undefined;
	}

	return {
		onLayout: ({ nativeEvent }: LayoutChangeEvent) => {
			size.current = nativeEvent.layout;
		},
		onStartShouldSetResponder: ({ nativeEvent }: GestureResponderEvent) => {
			const { locationX: x, locationY: y } = nativeEvent;
			const { width, height } = size.current;
			return x < 0 || y < 0 || x >= width || y >= height;
		},
		onResponderGrant: ({ nativeEvent }: GestureResponderEvent) => {
			cancel();
			start.current = { x: nativeEvent.pageX, y: nativeEvent.pageY };
			if (shouldOpenOnLongPress) {
				timer.current = setTimeout(onOpen, LONG_PRESS_DELAY_MS);
			}
		},
		onResponderMove: ({ nativeEvent }: GestureResponderEvent) => {
			if (
				start.current &&
				Math.hypot(
					nativeEvent.pageX - start.current.x,
					nativeEvent.pageY - start.current.y,
				) > MOVE_THRESHOLD
			) {
				cancel();
			}
		},
		onResponderRelease: () => {
			const pressed = start.current !== null;
			cancel();
			if (pressed && !shouldOpenOnLongPress) {
				onOpen();
			}
		},
		onResponderTerminate: cancel,
	};
}
