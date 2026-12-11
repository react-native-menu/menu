import type { CodegenTypes } from "react-native";

// Older versions of Codegen needs these names unqualified in the component spec.
export type DirectEventHandler<T> = CodegenTypes.DirectEventHandler<T>;
export type Int32 = CodegenTypes.Int32;
export type WithDefault<T extends string, V extends T> =
	CodegenTypes.WithDefault<T, V>;
