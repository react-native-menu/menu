import { useHitSlopPress } from "../useHitSlopPress";

jest.mock("react", () => ({
	...jest.requireActual("react"),
	useRef: (current: unknown) => ({ current }),
	useEffect: () => {},
}));

const hitSlop = { top: 20, bottom: 20, left: 20, right: 20 };

const touch = (x: number, y: number) =>
	// biome-ignore lint/suspicious/noExplicitAny: only the fields the hook reads
	({ nativeEvent: { locationX: x, locationY: y, pageX: x, pageY: y } }) as any;

const setup = (shouldOpenOnLongPress = false) => {
	const onOpen = jest.fn();
	const handlers = useHitSlopPress({ hitSlop, shouldOpenOnLongPress, onOpen });
	if (!handlers) {
		throw new Error("expected handlers");
	}
	// biome-ignore lint/suspicious/noExplicitAny: only the layout is read
	const layout = { nativeEvent: { layout: { width: 40, height: 40 } } } as any;
	handlers.onLayout?.(layout);
	return { handlers, onOpen };
};

beforeEach(() => {
	jest.useFakeTimers();
});

afterEach(() => {
	jest.useRealTimers();
});

it("adds no handlers without a hitSlop", () => {
	const onOpen = jest.fn();
	const zero = { top: 0, bottom: 0, left: 0, right: 0 };

	expect(useHitSlopPress({ hitSlop: undefined, onOpen })).toBeUndefined();
	expect(useHitSlopPress({ hitSlop: zero, onOpen })).toBeUndefined();
});

it("only takes touches outside the bounds", () => {
	const { handlers } = setup();
	const takes = (x: number, y: number) =>
		handlers.onStartShouldSetResponder?.(touch(x, y));

	expect(takes(20, 20)).toBe(false);
	expect(takes(0, 0)).toBe(false);
	expect(takes(-1, 20)).toBe(true);
	expect(takes(20, -1)).toBe(true);
	expect(takes(40, 20)).toBe(true);
	expect(takes(20, 40)).toBe(true);
});

it("opens on release", () => {
	const { handlers, onOpen } = setup();

	handlers.onResponderGrant?.(touch(-10, 20));
	expect(onOpen).not.toHaveBeenCalled();
	handlers.onResponderRelease?.(touch(-10, 20));
	expect(onOpen).toHaveBeenCalledTimes(1);
});

it("does not open after the finger moves away or the touch is cancelled", () => {
	const { handlers, onOpen } = setup();

	handlers.onResponderGrant?.(touch(-10, 20));
	handlers.onResponderMove?.(touch(-10, 31));
	handlers.onResponderRelease?.(touch(-10, 31));

	handlers.onResponderGrant?.(touch(-10, 20));
	handlers.onResponderTerminate?.(touch(-10, 20));

	expect(onOpen).not.toHaveBeenCalled();
});

it("opens a long-press menu while the finger is held, not on a tap", () => {
	const { handlers, onOpen } = setup(true);

	handlers.onResponderGrant?.(touch(-10, 20));
	handlers.onResponderRelease?.(touch(-10, 20));
	jest.advanceTimersByTime(1000);
	expect(onOpen).not.toHaveBeenCalled();

	handlers.onResponderGrant?.(touch(-10, 20));
	jest.advanceTimersByTime(500);
	expect(onOpen).toHaveBeenCalledTimes(1);
	handlers.onResponderRelease?.(touch(-10, 20));
	expect(onOpen).toHaveBeenCalledTimes(1);
});
