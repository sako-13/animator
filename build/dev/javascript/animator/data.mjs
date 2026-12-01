//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(drawings, selected) {
    super();
    this.drawings = drawings;
    this.selected = selected;
  }
}
export const Library$Library = (drawings, selected) =>
  new Library(drawings, selected);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$selected = (value) => value.selected;
export const Library$Library$1 = (value) => value.selected;

const library_key = "animator-library";

function result_name(drawing) {
  if (drawing instanceof Ok) {
    let name = drawing[0][0];
    return name;
  } else {
    return "";
  }
}

function drawing_decoder() {
  return $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success([name, source]); },
      );
    },
  );
}

function library_decoder() {
  return $decode.field(
    "drawings",
    $decode.list(drawing_decoder()),
    (drawings) => {
      return $decode.field(
        "selected",
        $decode.string,
        (selected) => {
          return $decode.success(new Library(drawings, selected));
        },
      );
    },
  );
}

export function load() {
  let fallback = new Library($examples.all, "fan");
  let $ = storage_get(library_key);
  if ($ instanceof Ok) {
    let text = $[0];
    let $1 = $json.parse(text, library_decoder());
    if ($1 instanceof Ok) {
      if ($1[0].drawings instanceof $Empty) {
        return fallback;
      } else {
        let library = $1[0];
        let $2 = $list.find(
          library.drawings,
          (d) => { return d[0] === library.selected; },
        );
        if ($2 instanceof Ok) {
          return library;
        } else {
          return new Library(
            library.drawings,
            (() => {
              let _pipe = $list.first(library.drawings);
              return result_name(_pipe);
            })(),
          );
        }
      }
    } else {
      return fallback;
    }
  } else {
    return fallback;
  }
}

export function save(library) {
  let _pipe = $json.object(
    listPrepend(
      ["selected", $json.string(library.selected)],
      listPrepend(
        [
          "drawings",
          $json.array(
            library.drawings,
            (d) => {
              return $json.object(
                listPrepend(
                  ["name", $json.string(d[0])],
                  listPrepend(["source", $json.string(d[1])], $List$Empty$const),
                ),
              );
            },
          ),
        ],
        $List$Empty$const,
      ),
    ),
  );
  let _pipe$1 = $json.to_string(_pipe);
  return ((_capture) => { return storage_set(library_key, _capture); })(_pipe$1);
}

export function source(library) {
  let $ = $list.find(
    library.drawings,
    (d) => { return d[0] === library.selected; },
  );
  if ($ instanceof Ok) {
    let source$1 = $[0][1];
    return source$1;
  } else {
    return "";
  }
}

export function update_source(library, source) {
  return new Library(
    $list.map(
      library.drawings,
      (d) => {
        let $ = d[0] === library.selected;
        if ($) {
          return [d[0], source];
        } else {
          return d;
        }
      },
    ),
    library.selected,
  );
}
