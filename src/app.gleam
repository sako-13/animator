//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://animator-pink.vercel.app/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    output: String,
    library: data.Library,
    shape_slider: Int,
    speed: Float,
  )
}

pub type Msg {
  SetCode(String)

  // Layout controls
  ToggleCode
  SetShape(String)
  SetSpeed(String)
  SelectDrawing(String)
  Reset
  SetSymmetry(String)
  SetPalette(String)
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = data.load()
  let source = data.source(library)
  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      library: library,
      shape_slider: 10,
      speed: 1.0,
    ),
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    SetSymmetry(value) -> {
      render.set_symmetry(value)
      #(model, effect.none())
    }
    SetPalette(value) -> {
      render.set_palette(value)
      #(model, effect.none())
    }

    SetCode(text) -> {
      let library = data.update_source(model.library, text)
      data.save(library)
      evaluate(Model(..model, source: text, library: library))
    }
    SetShape(value) ->
      case int.parse(value) {
        Ok(n) -> evaluate(Model(..model, shape_slider: n))
        Error(_) -> #(model, effect.none())
      }
    SetSpeed(value) ->
      case parse_speed(value) {
        Ok(rate) -> {
          render.set_speed(rate)
          #(Model(..model, speed: rate), effect.none())
        }
        Error(_) -> #(model, effect.none())
      }
    Reset -> {
      render.reset_clock()
      #(model, effect.none())
    }
    SelectDrawing(name) -> {
      let library = case name {
        "__new__" -> {
          let new_name = string_trim(data.prompt_drawing_name())
          case
            new_name == ""
            || list.any(model.library.drawings, fn(d) { d.0 == new_name })
          {
            True -> model.library
            False ->
              data.Library(
                selected: new_name,
                drawings: list.append(model.library.drawings, [
                  #(new_name, default_code),
                ]),
              )
          }
        }
        _ ->
          case list.any(model.library.drawings, fn(d) { d.0 == name }) {
            True -> data.Library(..model.library, selected: name)
            False -> model.library
          }
      }
      let source = data.source(library)
      data.save(library)
      let #(updated, _) =
        evaluate(Model(..model, library: library, source: source))
      #(updated, editor.mount(source, SetCode))
    }
  }
}

fn parse_speed(value: String) -> Result(Float, Nil) {
  case float.parse(value) {
    Ok(rate) -> Ok(rate)
    Error(_) -> int.parse(value) |> result.map(int.to_float)
  }
}

fn string_trim(value: String) -> String {
  string.trim(value)
}

fn evaluate(model: Model) -> #(Model, Effect(Msg)) {
  let #(paths, message) = case run_source(model.shape_slider, model.source) {
    Ok(paths) -> #(
      list.map(paths, fn(path) { render.render_path(path, "#d4c5a0") }),
      "",
    )
    Error(message) -> #([], message)
  }
  render.set_drawing(paths)
  render.reset_clock()
  #(Model(..model, output: message), effect.none())
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    html.div([attr.class("controls")], [
      html.label([], [
        html.text("Drawing "),
        html.select(
          [
            attr.attribute("data-test-id", "drawing-select"),
            attr.value(model.library.selected),
            event.on_change(SelectDrawing),
          ],
          list.append(
            list.map(model.library.drawings, fn(d) {
              html.option(
                [attr.value(d.0), attr.selected(d.0 == model.library.selected)],
                d.0,
              )
            }),
            [html.option([attr.value("__new__")], "New drawing…")],
          ),
        ),
      ]),
      html.label([], [
        html.text("Shape "),
        html.input([
          attr.type_("range"),
          attr.min("0"),
          attr.max("100"),
          attr.value(int.to_string(model.shape_slider)),
          attr.attribute("data-test-id", "shape-slider"),
          event.on_input(SetShape),
        ]),
      ]),
      html.label([], [
        html.text("Speed "),
        html.input([
          attr.type_("range"),
          attr.min("-3"),
          attr.max("3"),
          attr.step("0.1"),
          attr.value(float.to_string(model.speed)),
          attr.attribute("data-test-id", "speed-slider"),
          event.on_input(SetSpeed),
        ]),
      ]),
      html.label([], [
        html.text("Symmetry "),
        html.select([event.on_change(SetSymmetry)], [
          html.option([attr.value("1")], "Off"),
          html.option([attr.value("2")], "2-fold"),
          html.option([attr.value("4")], "4-fold"),
          html.option([attr.value("6")], "6-fold"),
          html.option([attr.value("8")], "8-fold"),
          html.option([attr.value("12")], "12-fold"),
        ]),
      ]),
      html.label([], [
        html.text("Palette "),
        html.select([event.on_change(SetPalette)], [
          html.option([attr.value("classic")], "Classic"),
          html.option([attr.value("aurora")], "Aurora"),
          html.option([attr.value("sunset")], "Sunset"),
          html.option([attr.value("ocean")], "Ocean"),
        ]),
      ]),
      html.button([event.on_click(Reset)], [html.text("Reset")]),
    ]),
    html.pre([attr.class("output"), attr.attribute("role", "alert")], [
      html.text(model.output),
    ]),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
