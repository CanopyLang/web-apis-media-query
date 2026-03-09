# canopy/web-apis-media-query

Reactive `matchMedia` subscriptions for Canopy applications. Detect user
preferences (dark mode, reduced motion, high contrast) and viewport
characteristics (breakpoints, orientation, print mode) using a declarative,
subscription-based API.

## Installation

```
canopy install canopy/web-apis-media-query
```

## Modules

### Media

Core `matchMedia` subscription API. Takes a raw CSS media query string and
produces a `Sub` that fires when the match state changes.

```canopy
import Media

subscriptions : Model -> Sub Msg
subscriptions model =
    Media.on "(min-width: 768px)" WideScreenChanged
```

### Media.Preference

Pre-built subscriptions for common user preferences:

- **Color scheme** (`prefers-color-scheme`) -- dark mode detection
- **Motion** (`prefers-reduced-motion`) -- accessibility for vestibular disorders
- **Contrast** (`forced-colors`) -- high contrast / forced colors mode
- **Transparency** (`prefers-reduced-transparency`)
- **Display mode** -- screen vs print detection
- **Orientation** -- portrait vs landscape

```canopy
import Media.Preference as Pref

subscriptions : Model -> Sub Msg
subscriptions _ =
    Sub.batch
        [ Pref.onColorScheme ColorSchemeChanged
        , Pref.onMotionPreference MotionPrefChanged
        ]
```

### Media.Breakpoint

Viewport breakpoint detection with pre-built configurations for Tailwind CSS
and Bootstrap, plus custom breakpoint support.

```canopy
import Media.Breakpoint as Breakpoint

subscriptions : Model -> Sub Msg
subscriptions _ =
    Breakpoint.onChange Breakpoint.tailwind BreakpointChanged

view : Model -> Html Msg
view model =
    if Breakpoint.isAtLeast Breakpoint.tailwind "md" model.breakpoint then
        viewDesktop model
    else
        viewMobile model
```

## Dark Mode Example

```canopy
import Media.Preference as Pref

type alias Model =
    { colorScheme : Pref.ColorScheme
    }

type Msg
    = ColorSchemeChanged Pref.ColorScheme

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        ColorSchemeChanged scheme ->
            ( { model | colorScheme = scheme }, Cmd.none )

subscriptions : Model -> Sub Msg
subscriptions _ =
    Pref.onColorScheme ColorSchemeChanged
```

## Accessible Animations Example

```canopy
import Media.Preference as Pref

subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ Pref.onMotionPreference MotionPrefChanged
        , case model.motionPref of
            Pref.NoPreference ->
                Browser.Events.onAnimationFrameDelta AnimationTick

            Pref.ReduceMotion ->
                Sub.none
        ]
```

## Browser Compatibility

- `matchMedia`: All browsers since IE 10
- `prefers-color-scheme`: Chrome 76+, Firefox 67+, Safari 12.1+
- `prefers-reduced-motion`: Chrome 74+, Firefox 63+, Safari 10.1+
- `prefers-contrast` / `forced-colors`: Chrome 89+, Firefox 89+, Safari 16+

## License

BSD-3-Clause
