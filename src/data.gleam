//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

import examples
import gleam/dynamic/decode
import gleam/json
import gleam/list

pub type Library {
  Library(drawings: List(#(String, String)), selected: String)
}

const library_key = "animator-library"

pub fn load() -> Library {
  let fallback = Library(examples.all, "fan")
  case storage_get(library_key) {
    Error(_) -> fallback
    Ok(text) ->
      case json.parse(text, library_decoder()) {
        Ok(Library([], _)) | Error(_) -> fallback
        Ok(library) ->
          case list.find(library.drawings, fn(d) { d.0 == library.selected }) {
            Ok(_) -> library
            Error(_) ->
              Library(
                library.drawings,
                list.first(library.drawings) |> result_name,
              )
          }
      }
  }
}

fn result_name(drawing: Result(#(String, String), Nil)) -> String {
  case drawing {
    Ok(#(name, _)) -> name
    Error(_) -> ""
  }
}

fn library_decoder() -> decode.Decoder(Library) {
  use drawings <- decode.field("drawings", decode.list(drawing_decoder()))
  use selected <- decode.field("selected", decode.string)
  decode.success(Library(drawings, selected))
}

fn drawing_decoder() -> decode.Decoder(#(String, String)) {
  use name <- decode.field("name", decode.string)
  use source <- decode.field("source", decode.string)
  decode.success(#(name, source))
}

pub fn save(library: Library) -> Nil {
  json.object([
    #("selected", json.string(library.selected)),
    #(
      "drawings",
      json.array(library.drawings, fn(d) {
        json.object([#("name", json.string(d.0)), #("source", json.string(d.1))])
      }),
    ),
  ])
  |> json.to_string
  |> storage_set(library_key, _)
}

pub fn source(library: Library) -> String {
  case list.find(library.drawings, fn(d) { d.0 == library.selected }) {
    Ok(#(_, source)) -> source
    Error(_) -> ""
  }
}

pub fn update_source(library: Library, source: String) -> Library {
  Library(
    ..library,
    drawings: list.map(library.drawings, fn(d) {
      case d.0 == library.selected {
        True -> #(d.0, source)
        False -> d
      }
    }),
  )
}
