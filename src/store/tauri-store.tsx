import type React from 'react';
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import {LazyStore as Store} from '@tauri-apps/plugin-store';
import {debug, warn} from '@tauri-apps/plugin-log';

const SaveDelay = 2000;

const stores: Record<string, Store> = {};

function getTauriStore(filename: string) {
	if (!Object.hasOwn(stores, filename)) {
		stores[filename] = new Store(filename, {defaults: {}, autoSave: false});
	}

	return stores[filename];
}

export function useTauriStore<T extends Record<string, unknown>>(key: string, defaultValue: T, storeName = 'data.dat'): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
	// StoreName is a path that is relative to AppData if not absolute
	const [state, setState] = useState<T>(defaultValue);
	const [loading, setLoading] = useState(true);
	const store = getTauriStore(storeName);
	const timeoutReference = useRef<ReturnType<typeof setInterval> | undefined>(null);

	useLayoutEffect(() => {
		let isAllowed = true;
		void store.get<T>(key)
			.then(value => {
				if (value === null || value === undefined) {
					void warn(`property '${key}' is not stored in '${storeName}'`);
				} else {
					void debug(`loaded property '${key}' from ${storeName}: ${JSON.stringify(value)}`);
				}

				if (!isAllowed || value === null || value === undefined) {
					return;
				}

				setState(value);
				for (const defaultKey of Object.keys(defaultValue)) {
					if (Object.hasOwn(value, defaultKey)) {
						continue;
					}

					void warn(`key '${defaultKey}' not found in property '${key}' store '${storeName}'`);
					setState(previousState => ({...previousState, [defaultKey]: defaultValue[defaultKey]}));
				}
			}).catch(() => {
				void store.set(key, defaultValue).then(() => {
					timeoutReference.current = setTimeout(() => {
						void store.save();
					}, SaveDelay);
				});
			})
			.then(() => {
				if (isAllowed) {
					setLoading(false);
				}
			});
		return () => {
			isAllowed = false;
		};
	}, []);
	// UseLayoutEffect does not like Promise return values.
	useEffect(() => {
		// Do not allow setState to be called before data has even been loaded!
		// this prevents overwriting
		if (loading) {
			return;
		}

		if (timeoutReference.current !== null) {
			clearTimeout(timeoutReference.current);
		}

		void store.set(key, state).then(() => {
			timeoutReference.current = setTimeout(() => {
				void store.save().catch(() => {
					void warn(`failed to save store ${storeName}`);
				});
			}, SaveDelay);
		});
		// Ensure data is saved by not clearing the timeout on unmount
	}, [state]);
	return [state, setState, loading];
}
