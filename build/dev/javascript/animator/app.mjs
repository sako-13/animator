//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, library, shape_slider, speed) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.library = library;
    this.shape_slider = shape_slider;
    this.speed = speed;
  }
}
export const Model$Model = (source, code_open, output, library, shape_slider, speed) =>
  new Model(source, code_open, output, library, shape_slider, speed);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$library = (value) => value.library;
export const Model$Model$3 = (value) => value.library;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$4 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$5 = (value) => value.speed;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class Reset extends $CustomType {}
export const Msg$Reset$const = new Reset();
export const Msg$Reset = () => Msg$Reset$const;
export const Msg$isReset = (value) => value instanceof Reset;

export class SetSymmetry extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSymmetry = ($0) => new SetSymmetry($0);
export const Msg$isSetSymmetry = (value) => value instanceof SetSymmetry;
export const Msg$SetSymmetry$0 = (value) => value[0];

export class SetPalette extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetPalette = ($0) => new SetPalette($0);
export const Msg$isSetPalette = (value) => value instanceof SetPalette;
export const Msg$SetPalette$0 = (value) => value[0];

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://animator-pink.vercel.app/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.load();
  let source = $data.source(library);
  return [
    new Model(source, true, "", library, 10, 1.0),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function evaluate(model) {
  let _block;
  let $1 = run_source(model.shape_slider, model.source);
  if ($1 instanceof Ok) {
    let paths = $1[0];
    _block = [
      $list.map(
        paths,
        (path) => { return $render.render_path(path, "#d4c5a0"); },
      ),
      "",
    ];
  } else {
    let message = $1[0];
    _block = [$List$Empty$const, message];
  }
  let $ = _block;
  let paths = $[0];
  let message = $[1];
  $render.set_drawing(paths);
  $render.reset_clock();
  return [
    new Model(
      model.source,
      model.code_open,
      message,
      model.library,
      model.shape_slider,
      model.speed,
    ),
    $effect.none(),
  ];
}

function string_trim(value) {
  return $string.trim(value);
}

function parse_speed(value) {
  let $ = $float.parse(value);
  if ($ instanceof Ok) {
    return $;
  } else {
    let _pipe = $int.parse(value);
    return $result.map(_pipe, $int.to_float);
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $data.update_source(model.library, text);
    $data.save(library);
    return evaluate(
      new Model(
        text,
        model.code_open,
        model.output,
        library,
        model.shape_slider,
        model.speed,
      ),
    );
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.output,
        model.library,
        model.shape_slider,
        model.speed,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShape) {
    let value = msg[0];
    let $ = $int.parse(value);
    if ($ instanceof Ok) {
      let n = $[0];
      return evaluate(
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.library,
          n,
          model.speed,
        ),
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let value = msg[0];
    let $ = parse_speed(value);
    if ($ instanceof Ok) {
      let rate = $[0];
      $render.set_speed(rate);
      return [
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.library,
          model.shape_slider,
          rate,
        ),
        $effect.none(),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    let _block;
    if (name === "__new__") {
      let new_name = string_trim($data.prompt_drawing_name());
      let $ = (new_name === "") || $list.any(
        model.library.drawings,
        (d) => { return d[0] === new_name; },
      );
      if ($) {
        _block = model.library;
      } else {
        _block = new $data.Library(
          $list.append(
            model.library.drawings,
            listPrepend([new_name, default_code], $List$Empty$const),
          ),
          new_name,
        );
      }
    } else {
      let $ = $list.any(
        model.library.drawings,
        (d) => { return d[0] === name; },
      );
      if ($) {
        let _record = model.library;
        _block = new $data.Library(_record.drawings, name);
      } else {
        _block = model.library;
      }
    }
    let library = _block;
    let source = $data.source(library);
    $data.save(library);
    let $ = evaluate(
      new Model(
        source,
        model.code_open,
        model.output,
        library,
        model.shape_slider,
        model.speed,
      ),
    );
    let updated = $[0];
    return [
      updated,
      $editor.mount(source, (var0) => { return new SetCode(var0); }),
    ];
  } else if (msg instanceof Reset) {
    $render.reset_clock();
    return [model, $effect.none()];
  } else if (msg instanceof SetSymmetry) {
    let value = msg[0];
    $render.set_symmetry(value);
    return [model, $effect.none()];
  } else {
    let value = msg[0];
    $render.set_palette(value);
    return [model, $effect.none()];
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(
          $html.div(
            listPrepend($attr.class$("controls"), $List$Empty$const),
            listPrepend(
              $html.label(
                $List$Empty$const,
                listPrepend(
                  $html.text("Drawing "),
                  listPrepend(
                    $html.select(
                      listPrepend(
                        $attr.attribute("data-test-id", "drawing-select"),
                        listPrepend(
                          $attr.value(model.library.selected),
                          listPrepend(
                            $event.on_change(
                              (var0) => { return new SelectDrawing(var0); },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                      $list.append(
                        $list.map(
                          model.library.drawings,
                          (d) => {
                            return $html.option(
                              listPrepend(
                                $attr.value(d[0]),
                                listPrepend(
                                  $attr.selected(
                                    d[0] === model.library.selected,
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                              d[0],
                            );
                          },
                        ),
                        listPrepend(
                          $html.option(
                            listPrepend(
                              $attr.value("__new__"),
                              $List$Empty$const,
                            ),
                            "New drawing…",
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend(
                $html.label(
                  $List$Empty$const,
                  listPrepend(
                    $html.text("Shape "),
                    listPrepend(
                      $html.input(
                        listPrepend(
                          $attr.type_("range"),
                          listPrepend(
                            $attr.min("0"),
                            listPrepend(
                              $attr.max("100"),
                              listPrepend(
                                $attr.value($int.to_string(model.shape_slider)),
                                listPrepend(
                                  $attr.attribute(
                                    "data-test-id",
                                    "shape-slider",
                                  ),
                                  listPrepend(
                                    $event.on_input(
                                      (var0) => { return new SetShape(var0); },
                                    ),
                                    $List$Empty$const,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend(
                  $html.label(
                    $List$Empty$const,
                    listPrepend(
                      $html.text("Speed "),
                      listPrepend(
                        $html.input(
                          listPrepend(
                            $attr.type_("range"),
                            listPrepend(
                              $attr.min("-3"),
                              listPrepend(
                                $attr.max("3"),
                                listPrepend(
                                  $attr.step("0.1"),
                                  listPrepend(
                                    $attr.value($float.to_string(model.speed)),
                                    listPrepend(
                                      $attr.attribute(
                                        "data-test-id",
                                        "speed-slider",
                                      ),
                                      listPrepend(
                                        $event.on_input(
                                          (var0) => {
                                            return new SetSpeed(var0);
                                          },
                                        ),
                                        $List$Empty$const,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                  listPrepend(
                    $html.label(
                      $List$Empty$const,
                      listPrepend(
                        $html.text("Symmetry "),
                        listPrepend(
                          $html.select(
                            listPrepend(
                              $event.on_change(
                                (var0) => { return new SetSymmetry(var0); },
                              ),
                              $List$Empty$const,
                            ),
                            listPrepend(
                              $html.option(
                                listPrepend($attr.value("1"), $List$Empty$const),
                                "Off",
                              ),
                              listPrepend(
                                $html.option(
                                  listPrepend(
                                    $attr.value("2"),
                                    $List$Empty$const,
                                  ),
                                  "2-fold",
                                ),
                                listPrepend(
                                  $html.option(
                                    listPrepend(
                                      $attr.value("4"),
                                      $List$Empty$const,
                                    ),
                                    "4-fold",
                                  ),
                                  listPrepend(
                                    $html.option(
                                      listPrepend(
                                        $attr.value("6"),
                                        $List$Empty$const,
                                      ),
                                      "6-fold",
                                    ),
                                    listPrepend(
                                      $html.option(
                                        listPrepend(
                                          $attr.value("8"),
                                          $List$Empty$const,
                                        ),
                                        "8-fold",
                                      ),
                                      listPrepend(
                                        $html.option(
                                          listPrepend(
                                            $attr.value("12"),
                                            $List$Empty$const,
                                          ),
                                          "12-fold",
                                        ),
                                        $List$Empty$const,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.label(
                        $List$Empty$const,
                        listPrepend(
                          $html.text("Palette "),
                          listPrepend(
                            $html.select(
                              listPrepend(
                                $event.on_change(
                                  (var0) => { return new SetPalette(var0); },
                                ),
                                $List$Empty$const,
                              ),
                              listPrepend(
                                $html.option(
                                  listPrepend(
                                    $attr.value("classic"),
                                    $List$Empty$const,
                                  ),
                                  "Classic",
                                ),
                                listPrepend(
                                  $html.option(
                                    listPrepend(
                                      $attr.value("aurora"),
                                      $List$Empty$const,
                                    ),
                                    "Aurora",
                                  ),
                                  listPrepend(
                                    $html.option(
                                      listPrepend(
                                        $attr.value("sunset"),
                                        $List$Empty$const,
                                      ),
                                      "Sunset",
                                    ),
                                    listPrepend(
                                      $html.option(
                                        listPrepend(
                                          $attr.value("ocean"),
                                          $List$Empty$const,
                                        ),
                                        "Ocean",
                                      ),
                                      $List$Empty$const,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                      listPrepend(
                        $html.button(
                          listPrepend(
                            $event.on_click(Msg$Reset$const),
                            $List$Empty$const,
                          ),
                          listPrepend($html.text("Reset"), $List$Empty$const),
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
          listPrepend(
            $html.pre(
              listPrepend(
                $attr.class$("output"),
                listPrepend($attr.attribute("role", "alert"), $List$Empty$const),
              ),
              listPrepend($html.text(model.output), $List$Empty$const),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      311,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 9904,
        end: 9953,
        pattern_start: 9915,
        pattern_end: 9920
      }
    )
  }
  return undefined;
}
