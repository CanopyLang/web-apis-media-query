// Canopy Media Query FFI — window.matchMedia binding
//
// Imported in Media module via:
//   foreign import javascript "external/media.js" as MediaFFI


/**
 * Call window.matchMedia with a CSS media query string.
 * Returns a MediaQueryList object (as opaque Value).
 *
 * @canopy-type String -> Task Never Json.Decode.Value
 * @name matchMedia
 */
var matchMedia = function(queryString) {
	return _Scheduler_binding(function(callback) {
		var mql = null;
		try {
			if (typeof window !== 'undefined' && window.matchMedia) {
				mql = window.matchMedia(queryString);
			}
		} catch (e) {
			// Ignore in non-browser environments
		}
		// Wrap in an object so it survives as opaque Value
		callback(_Scheduler_succeed(mql ? { mql: mql } : { mql: null }));
	});
};


/**
 * Get the current matches boolean from a MediaQueryList.
 *
 * @canopy-type Json.Decode.Value -> Task Never Bool
 * @name getMatches
 */
var getMatches = function(handle) {
	return _Scheduler_binding(function(callback) {
		var matches = false;
		try {
			if (handle && handle.mql) {
				matches = handle.mql.matches;
			}
		} catch (e) {
			// Default to false
		}
		callback(_Scheduler_succeed(matches));
	});
};


/**
 * Add a change event listener to a MediaQueryList.
 * Calls sendToSelf whenever the match state changes.
 * Returns a handle for removal.
 *
 * @canopy-type (Json.Decode.Value -> a) -> Json.Decode.Value -> Task Never Json.Decode.Value
 * @name addChangeListener
 */
var addChangeListener = F2(function(sendToSelf, handle) {
	return _Scheduler_binding(function(callback) {
		var listener = null;
		try {
			if (handle && handle.mql) {
				listener = function(event) {
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({ $: 'MediaChange', a: event.matches })
					));
				};
				if (handle.mql.addEventListener) {
					handle.mql.addEventListener('change', listener);
				} else if (handle.mql.addListener) {
					// Fallback for Safari < 14
					handle.mql.addListener(listener);
				}
			}
		} catch (e) {
			// Ignore in non-browser environments
		}
		callback(_Scheduler_succeed({ mql: handle ? handle.mql : null, listener: listener }));
	});
});


/**
 * Remove a change event listener from a MediaQueryList.
 *
 * @canopy-type Json.Decode.Value -> Task Never ()
 * @name removeChangeListener
 */
var removeChangeListener = function(handle) {
	return _Scheduler_binding(function(callback) {
		try {
			if (handle && handle.mql && handle.listener) {
				if (handle.mql.removeEventListener) {
					handle.mql.removeEventListener('change', handle.listener);
				} else if (handle.mql.removeListener) {
					// Fallback for Safari < 14
					handle.mql.removeListener(handle.listener);
				}
			}
		} catch (e) {
			// Ignore cleanup errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
};


/**
 * Check current matches state synchronously from a query string.
 * Used for one-shot queries.
 *
 * @canopy-type String -> Task Never Bool
 * @name queryMatches
 */
var queryMatches = function(queryString) {
	return _Scheduler_binding(function(callback) {
		var matches = false;
		try {
			if (typeof window !== 'undefined' && window.matchMedia) {
				matches = window.matchMedia(queryString).matches;
			}
		} catch (e) {
			// Default to false
		}
		callback(_Scheduler_succeed(matches));
	});
};


/**
 * Decode a self-message event value.
 *
 * @canopy-type Json.Decode.Decoder msg -> Json.Decode.Value -> Maybe msg
 * @name decodeSelfMsg
 */
var decodeSelfMsg = F2(function(decoder, value) {
	var result = _Json_runHelp(decoder, value);
	return _Result_isOk(result) ? _Maybe_Just(result.a) : _Maybe_Nothing;
});
