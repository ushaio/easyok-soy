/**
 * @license
 * KLineChart v9.8.10
 * Copyright (c) 2019 lihu.
 * Licensed under Apache License 2.0 https://www.apache.org/licenses/LICENSE-2.0
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined'
    ? factory(exports)
    : typeof define === 'function' && define.amd
      ? define(['exports'], factory)
      : ((global = typeof globalThis !== 'undefined' ? globalThis : global || self),
        factory((global.klinecharts = {})));
})(this, function (exports) {
  /******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
  /* global Reflect, Promise, SuppressedError, Symbol, Iterator */

  let extendStatics = function (d, b) {
    extendStatics =
      Object.setPrototypeOf ||
      ({ __proto__: [] } instanceof Array &&
        function (d, b) {
          d.__proto__ = b;
        }) ||
      function (d, b) {
        for (const p in b) if (Object.hasOwn(b, p)) d[p] = b[p];
      };
    return extendStatics(d, b);
  };

  function __extends(d, b) {
    if (typeof b !== 'function' && b !== null)
      throw new TypeError(`Class extends value ${String(b)} is not a constructor or null`);
    extendStatics(d, b);
    function __() {
      this.constructor = d;
    }
    d.prototype = b === null ? Object.create(b) : ((__.prototype = b.prototype), new __());
  }

  let __assign = function () {
    __assign =
      Object.assign ||
      function __assign(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
          s = arguments[i];
          for (const p in s) if (Object.hasOwn(s, p)) t[p] = s[p];
        }
        return t;
      };
    return __assign.apply(this, arguments);
  };

  function __awaiter(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P ||= Promise)(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  }

  function __generator(thisArg, body) {
    let _ = {
      label: 0,
      sent() {
        if (t[0] & 1) throw t[1];
        return t[1];
      },
      trys: [],
      ops: []
    };
    let f;
    let y;
    let t;
    let g = Object.create((typeof Iterator === 'function' ? Iterator : Object).prototype);
    return (
      (g.next = verb(0)),
      (g.throw = verb(1)),
      (g.return = verb(2)),
      typeof Symbol === 'function' &&
        (g[Symbol.iterator] = function () {
          return this;
        }),
      g
    );
    function verb(n) {
      return function (v) {
        return step([n, v]);
      };
    }
    function step(op) {
      if (f) throw new TypeError('Generator is already executing.');
      while ((g && ((g = 0), op[0] && (_ = 0)), _))
        try {
          if (
            ((f = 1),
            y &&
              (t = op[0] & 2 ? y.return : op[0] ? y.throw || ((t = y.return) && t.call(y), 0) : y.next) &&
              !(t = t.call(y, op[1])).done)
          )
            return t;
          if (((y = 0), t)) op = [op[0] & 2, t.value];
          switch (op[0]) {
            case 0:
            case 1:
              t = op;
              break;
            case 4:
              _.label++;
              return { value: op[1], done: false };
            case 5:
              _.label++;
              y = op[1];
              op = [0];
              continue;
            case 7:
              op = _.ops.pop();
              _.trys.pop();
              continue;
            default:
              if (!((t = _.trys), (t = t.length > 0 && t[t.length - 1])) && (op[0] === 6 || op[0] === 2)) {
                _ = 0;
                continue;
              }
              if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) {
                _.label = op[1];
                break;
              }
              if (op[0] === 6 && _.label < t[1]) {
                _.label = t[1];
                t = op;
                break;
              }
              if (t && _.label < t[2]) {
                _.label = t[2];
                _.ops.push(op);
                break;
              }
              if (t[2]) _.ops.pop();
              _.trys.pop();
              continue;
          }
          op = body.call(thisArg, _);
        } catch (e) {
          op = [6, e];
          y = 0;
        } finally {
          f = t = 0;
        }
      if (op[0] & 5) throw op[1];
      return { value: op[0] ? op[1] : void 0, done: true };
    }
  }

  function __values(o) {
    const s = typeof Symbol === 'function' && Symbol.iterator;
    const m = s && o[s];
    let i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === 'number')
      return {
        next() {
          if (o && i >= o.length) o = void 0;
          return { value: o && o[i++], done: !o };
        }
      };
    throw new TypeError(s ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
  }

  function __read(o, n) {
    let m = typeof Symbol === 'function' && o[Symbol.iterator];
    if (!m) return o;
    const i = m.call(o);
    let r;
    const ar = [];
    let e;
    try {
      while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    } catch (error) {
      e = { error };
    } finally {
      try {
        if (r && !r.done && (m = i.return)) m.call(i);
      } finally {
        if (e) throw e.error;
      }
    }
    return ar;
  }

  function __spreadArray(to, from, pack) {
    if (pack || arguments.length === 2)
      for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
          if (!ar) ar = Array.prototype.slice.call(from, 0, i);
          ar[i] = from[i];
        }
      }
    return to.concat(ar || Array.prototype.slice.call(from));
  }

  typeof SuppressedError === 'function'
    ? SuppressedError
    : function (error, suppressed, message) {
        const e = new Error(message);
        return ((e.name = 'SuppressedError'), (e.error = error), (e.suppressed = suppressed), e);
      };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * line type
   */
  exports.LineType = void 0;
  (function (LineType) {
    LineType.Dashed = 'dashed';
    LineType.Solid = 'solid';
  })((exports.LineType ||= {}));
  exports.PolygonType = void 0;
  (function (PolygonType) {
    PolygonType.Stroke = 'stroke';
    PolygonType.Fill = 'fill';
    PolygonType.StrokeFill = 'stroke_fill';
  })((exports.PolygonType ||= {}));
  exports.TooltipShowRule = void 0;
  (function (TooltipShowRule) {
    TooltipShowRule.Always = 'always';
    TooltipShowRule.FollowCross = 'follow_cross';
    TooltipShowRule.None = 'none';
  })((exports.TooltipShowRule ||= {}));
  exports.TooltipShowType = void 0;
  (function (TooltipShowType) {
    TooltipShowType.Standard = 'standard';
    TooltipShowType.Rect = 'rect';
  })((exports.TooltipShowType ||= {}));
  exports.TooltipIconPosition = void 0;
  (function (TooltipIconPosition) {
    TooltipIconPosition.Left = 'left';
    TooltipIconPosition.Middle = 'middle';
    TooltipIconPosition.Right = 'right';
  })((exports.TooltipIconPosition ||= {}));
  exports.CandleTooltipRectPosition = void 0;
  (function (CandleTooltipRectPosition) {
    CandleTooltipRectPosition.Fixed = 'fixed';
    CandleTooltipRectPosition.Pointer = 'pointer';
  })((exports.CandleTooltipRectPosition ||= {}));
  exports.CandleType = void 0;
  (function (CandleType) {
    CandleType.CandleSolid = 'candle_solid';
    CandleType.CandleStroke = 'candle_stroke';
    CandleType.CandleUpStroke = 'candle_up_stroke';
    CandleType.CandleDownStroke = 'candle_down_stroke';
    CandleType.Ohlc = 'ohlc';
    CandleType.Area = 'area';
  })((exports.CandleType ||= {}));
  exports.YAxisPosition = void 0;
  (function (YAxisPosition) {
    YAxisPosition.Left = 'left';
    YAxisPosition.Right = 'right';
  })((exports.YAxisPosition ||= {}));
  exports.YAxisType = void 0;
  (function (YAxisType) {
    YAxisType.Normal = 'normal';
    YAxisType.Percentage = 'percentage';
    YAxisType.Log = 'log';
  })((exports.YAxisType ||= {}));
  const red = '#F92855';
  const alphaRed = 'rgba(249, 40, 85, .7)';
  const green = '#2DC08E';
  const alphaGreen = 'rgba(45, 192, 142, .7)';
  const grey = '#888888';
  const white = '#FFFFFF';
  const blue = '#1677FF';
  const textColor = '#76808F';
  const axisLineColor = '#DDDDDD';
  function getAlphaBlue(alpha) {
    return 'rgba(22, 119, 255, '.concat(alpha, ')');
  }
  function getDefaultGridStyle() {
    function item() {
      return {
        show: true,
        size: 1,
        color: '#EDEDED',
        style: exports.LineType.Dashed,
        dashedValue: [2, 2]
      };
    }
    return {
      show: true,
      horizontal: item(),
      vertical: item()
    };
  }
  /**
   * Get default candle style
   * @type {{area: {backgroundColor: [{offset: number, color: string}, {offset: number, color: string}], lineColor: string, lineSize: number, value: string}, bar: {noChangeColor: string, upColor: string, downColor: string}, tooltip: {rect: {offsetTop: number, fillColor: string, borderColor: string, paddingBottom: number, borderRadius: number, paddingRight: number, borderSize: number, offsetLeft: number, paddingTop: number, paddingLeft: number, offsetRight: number}, showRule: string, values: null, showType: string, text: {marginRight: number, size: number, color: string, weight: string, marginBottom: number, family: string, marginTop: number, marginLeft: number}, labels: string[]}, type: string, priceMark: {high: {textMargin: number, textSize: number, color: string, textFamily: string, show: boolean, textWeight: string}, last: {noChangeColor: string, upColor: string, line: {dashValue: number[], size: number, show: boolean, style: string}, show: boolean, text: {paddingBottom: number, size: number, color: string, paddingRight: number, show: boolean, weight: string, paddingTop: number, family: string, paddingLeft: number}, downColor: string}, low: {textMargin: number, textSize: number, color: string, textFamily: string, show: boolean, textWeight: string}, show: boolean}}}
   */
  function getDefaultCandleStyle() {
    const highLow = {
      show: true,
      color: textColor,
      textOffset: 5,
      textSize: 10,
      textFamily: 'Helvetica Neue',
      textWeight: 'normal'
    };
    return {
      type: exports.CandleType.CandleSolid,
      bar: {
        upColor: green,
        downColor: red,
        noChangeColor: grey,
        upBorderColor: green,
        downBorderColor: red,
        noChangeBorderColor: grey,
        upWickColor: green,
        downWickColor: red,
        noChangeWickColor: grey
      },
      area: {
        lineSize: 2,
        lineColor: blue,
        smooth: false,
        value: 'close',
        backgroundColor: [
          {
            offset: 0,
            color: getAlphaBlue(0.01)
          },
          {
            offset: 1,
            color: getAlphaBlue(0.2)
          }
        ],
        point: {
          show: true,
          color: blue,
          radius: 4,
          rippleColor: getAlphaBlue(0.3),
          rippleRadius: 8,
          animation: true,
          animationDuration: 1000
        }
      },
      priceMark: {
        show: true,
        high: { ...highLow },
        low: { ...highLow },
        last: {
          show: true,
          upColor: green,
          downColor: red,
          noChangeColor: grey,
          line: {
            show: true,
            style: exports.LineType.Dashed,
            dashedValue: [4, 4],
            size: 1
          },
          text: {
            show: true,
            style: exports.PolygonType.Fill,
            size: 12,
            paddingLeft: 4,
            paddingTop: 4,
            paddingRight: 4,
            paddingBottom: 4,
            borderColor: 'transparent',
            borderStyle: exports.LineType.Solid,
            borderSize: 0,
            borderDashedValue: [2, 2],
            color: white,
            family: 'Helvetica Neue',
            weight: 'normal',
            borderRadius: 2
          }
        }
      },
      tooltip: {
        offsetLeft: 4,
        offsetTop: 6,
        offsetRight: 4,
        offsetBottom: 6,
        showRule: exports.TooltipShowRule.Always,
        showType: exports.TooltipShowType.Standard,
        custom: [
          { title: 'time', value: '{time}' },
          { title: 'open', value: '{open}' },
          { title: 'high', value: '{high}' },
          { title: 'low', value: '{low}' },
          { title: 'close', value: '{close}' },
          { title: 'volume', value: '{volume}' }
        ],
        defaultValue: 'n/a',
        rect: {
          position: exports.CandleTooltipRectPosition.Fixed,
          paddingLeft: 4,
          paddingRight: 4,
          paddingTop: 4,
          paddingBottom: 4,
          offsetLeft: 4,
          offsetTop: 4,
          offsetRight: 4,
          offsetBottom: 4,
          borderRadius: 4,
          borderSize: 1,
          borderColor: '#F2F3F5',
          color: '#FEFEFE'
        },
        text: {
          size: 12,
          family: 'Helvetica Neue',
          weight: 'normal',
          color: textColor,
          marginLeft: 8,
          marginTop: 4,
          marginRight: 8,
          marginBottom: 4
        },
        icons: []
      }
    };
  }
  /**
   * Get default indicator style
   */
  function getDefaultIndicatorStyle() {
    const lines = ['#FF9600', '#935EBD', blue, '#E11D74', '#01C5C4'].map(function (color) {
      return {
        style: exports.LineType.Solid,
        smooth: false,
        size: 1,
        dashedValue: [2, 2],
        color
      };
    });
    return {
      ohlc: {
        upColor: alphaGreen,
        downColor: alphaRed,
        noChangeColor: grey
      },
      bars: [
        {
          style: exports.PolygonType.Fill,
          borderStyle: exports.LineType.Solid,
          borderSize: 1,
          borderDashedValue: [2, 2],
          upColor: alphaGreen,
          downColor: alphaRed,
          noChangeColor: grey
        }
      ],
      lines,
      circles: [
        {
          style: exports.PolygonType.Fill,
          borderStyle: exports.LineType.Solid,
          borderSize: 1,
          borderDashedValue: [2, 2],
          upColor: alphaGreen,
          downColor: alphaRed,
          noChangeColor: grey
        }
      ],
      lastValueMark: {
        show: false,
        text: {
          show: false,
          style: exports.PolygonType.Fill,
          color: white,
          size: 12,
          family: 'Helvetica Neue',
          weight: 'normal',
          borderStyle: exports.LineType.Solid,
          borderColor: 'transparent',
          borderSize: 0,
          borderDashedValue: [2, 2],
          paddingLeft: 4,
          paddingTop: 4,
          paddingRight: 4,
          paddingBottom: 4,
          borderRadius: 2
        }
      },
      tooltip: {
        offsetLeft: 4,
        offsetTop: 6,
        offsetRight: 4,
        offsetBottom: 6,
        showRule: exports.TooltipShowRule.Always,
        showType: exports.TooltipShowType.Standard,
        showName: true,
        showParams: true,
        defaultValue: 'n/a',
        text: {
          size: 12,
          family: 'Helvetica Neue',
          weight: 'normal',
          color: textColor,
          marginLeft: 8,
          marginTop: 4,
          marginRight: 8,
          marginBottom: 4
        },
        icons: []
      }
    };
  }
  function getDefaultXAxisStyle() {
    return {
      show: true,
      size: 'auto',
      axisLine: {
        show: true,
        color: axisLineColor,
        size: 1
      },
      tickText: {
        show: true,
        color: textColor,
        size: 12,
        family: 'Helvetica Neue',
        weight: 'normal',
        marginStart: 4,
        marginEnd: 4
      },
      tickLine: {
        show: true,
        size: 1,
        length: 3,
        color: axisLineColor
      }
    };
  }
  function getDefaultYAxisStyle() {
    const style = getDefaultXAxisStyle();
    style.type = exports.YAxisType.Normal;
    style.position = exports.YAxisPosition.Right;
    style.inside = false;
    style.reverse = false;
    return style;
  }
  function getDefaultCrosshairStyle() {
    function item() {
      return {
        show: true,
        line: {
          show: true,
          style: exports.LineType.Dashed,
          dashedValue: [4, 2],
          size: 1,
          color: textColor
        },
        text: {
          show: true,
          style: exports.PolygonType.Fill,
          color: white,
          size: 12,
          family: 'Helvetica Neue',
          weight: 'normal',
          borderStyle: exports.LineType.Solid,
          borderDashedValue: [2, 2],
          borderSize: 1,
          borderColor: textColor,
          borderRadius: 2,
          paddingLeft: 4,
          paddingRight: 4,
          paddingTop: 4,
          paddingBottom: 4,
          backgroundColor: textColor
        }
      };
    }
    return {
      show: true,
      horizontal: item(),
      vertical: item()
    };
  }
  function getDefaultOverlayStyle() {
    const pointBorderColor = getAlphaBlue(0.35);
    const alphaBg = getAlphaBlue(0.25);
    function text() {
      return {
        style: exports.PolygonType.Fill,
        color: white,
        size: 12,
        family: 'Helvetica Neue',
        weight: 'normal',
        borderStyle: exports.LineType.Solid,
        borderDashedValue: [2, 2],
        borderSize: 1,
        borderRadius: 2,
        borderColor: blue,
        paddingLeft: 4,
        paddingRight: 4,
        paddingTop: 4,
        paddingBottom: 4,
        backgroundColor: blue
      };
    }
    return {
      point: {
        color: blue,
        borderColor: pointBorderColor,
        borderSize: 1,
        radius: 5,
        activeColor: blue,
        activeBorderColor: pointBorderColor,
        activeBorderSize: 3,
        activeRadius: 5
      },
      line: {
        style: exports.LineType.Solid,
        smooth: false,
        color: blue,
        size: 1,
        dashedValue: [2, 2]
      },
      rect: {
        style: exports.PolygonType.Fill,
        color: alphaBg,
        borderColor: blue,
        borderSize: 1,
        borderRadius: 0,
        borderStyle: exports.LineType.Solid,
        borderDashedValue: [2, 2]
      },
      polygon: {
        style: exports.PolygonType.Fill,
        color: blue,
        borderColor: blue,
        borderSize: 1,
        borderStyle: exports.LineType.Solid,
        borderDashedValue: [2, 2]
      },
      circle: {
        style: exports.PolygonType.Fill,
        color: alphaBg,
        borderColor: blue,
        borderSize: 1,
        borderStyle: exports.LineType.Solid,
        borderDashedValue: [2, 2]
      },
      arc: {
        style: exports.LineType.Solid,
        color: blue,
        size: 1,
        dashedValue: [2, 2]
      },
      text: text(),
      rectText: text()
    };
  }
  function getDefaultSeparatorStyle() {
    return {
      size: 1,
      color: axisLineColor,
      fill: true,
      activeBackgroundColor: getAlphaBlue(0.08)
    };
  }
  function getDefaultStyles() {
    return {
      grid: getDefaultGridStyle(),
      candle: getDefaultCandleStyle(),
      indicator: getDefaultIndicatorStyle(),
      xAxis: getDefaultXAxisStyle(),
      yAxis: getDefaultYAxisStyle(),
      separator: getDefaultSeparatorStyle(),
      crosshair: getDefaultCrosshairStyle(),
      overlay: getDefaultOverlayStyle()
    };
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function log(templateText, tagStyle, messageStyle, api, invalidParam, append) {
    {
      const apiStr =
        api !== '' ? 'Call api `'.concat(api, '`').concat(invalidParam !== '' || append !== '' ? ', ' : '.') : '';
      const invalidParamStr =
        invalidParam !== '' ? 'invalid parameter `'.concat(invalidParam, '`').concat(append !== '' ? ', ' : '.') : '';
      const appendStr = append !== '' ? append : '';
      console.log(templateText, tagStyle, messageStyle, apiStr, invalidParamStr, appendStr);
    }
  }
  function logWarn(api, invalidParam, append) {
    log(
      '%c😑 klinecharts warning%c %s%s%s',
      'padding:3px 4px;border-radius:2px;color:#ffffff;background-color:#FF9600',
      'color:#FF9600',
      api,
      invalidParam,
      append !== null && append !== void 0 ? append : ''
    );
  }
  function logError(api, invalidParam, append) {
    log(
      '%c😟 klinecharts error%c %s%s%s',
      'padding:3px 4px;border-radius:2px;color:#ffffff;background-color:#F92855;',
      'color:#F92855;',
      api,
      invalidParam,
      append
    );
  }
  function logTag() {
    log(
      '%c❤️ Welcome to klinecharts. Version is 9.8.10',
      'border-radius:4px;border:dashed 1px #1677FF;line-height:70px;padding:0 20px;margin:16px 0;font-size:14px;color:#1677FF;',
      '',
      '',
      '',
      ''
    );
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function merge(target, source) {
    if (!isObject(target) && !isObject(source)) {
      return;
    }
    for (const key in source) {
      if (Object.hasOwn(source, key)) {
        const targetProp = target[key];
        const sourceProp = source[key];
        if (isObject(sourceProp) && isObject(targetProp)) {
          merge(targetProp, sourceProp);
        } else if (isValid(source[key])) {
          target[key] = clone(source[key]);
        }
      }
    }
  }
  function clone(target) {
    if (!isObject(target)) {
      return target;
    }
    let copy;
    if (isArray(target)) {
      copy = [];
    } else {
      copy = {};
    }
    for (const key in target) {
      if (Object.hasOwn(target, key)) {
        const v = target[key];
        if (isObject(v)) {
          copy[key] = clone(v);
        } else {
          copy[key] = v;
        }
      }
    }
    return copy;
  }
  function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
  }
  function isFunction(value) {
    return typeof value === 'function';
  }
  function isObject(value) {
    return typeof value === 'object' && isValid(value);
  }
  function isNumber(value) {
    return typeof value === 'number' && !isNaN(value);
  }
  function isValid(value) {
    return value !== null && value !== undefined;
  }
  function isBoolean(value) {
    return typeof value === 'boolean';
  }
  function isString(value) {
    return typeof value === 'string';
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const reEscapeChar = /\\(\\)?/g;
  const rePropName = RegExp(
    '[^.[\\]]+' +
      '|' +
      '\\[(?:' +
      '([^"\'][^[]*)' +
      '|' +
      '(["\'])((?:(?!\\2)[^\\\\]|\\\\.)*?)\\2' +
      ')\\]' +
      '|' +
      '(?=(?:\\.|\\[\\])(?:\\.|\\[\\]|$))',
    'g'
  );
  function formatValue(data, key, defaultValue) {
    if (isValid(data)) {
      const path_1 = [];
      key.replace(rePropName, function (subString) {
        const args = [];
        for (let _i = 1; _i < arguments.length; _i++) {
          args[_i - 1] = arguments[_i];
        }
        let k = subString;
        if (isValid(args[1])) {
          k = args[2].replace(reEscapeChar, '$1');
        } else if (isValid(args[0])) {
          k = args[0].trim();
        }
        path_1.push(k);
        return '';
      });
      let value = data;
      let index = 0;
      const length_1 = path_1.length;
      while (isValid(value) && index < length_1) {
        value = value === null || value === void 0 ? void 0 : value[path_1[index++]];
      }
      return isValid(value) ? value : defaultValue !== null && defaultValue !== void 0 ? defaultValue : '--';
    }
    return defaultValue !== null && defaultValue !== void 0 ? defaultValue : '--';
  }
  function formatDate(dateTimeFormat, timestamp, format) {
    const date = {};
    dateTimeFormat.formatToParts(new Date(timestamp)).forEach(function (_a) {
      const type = _a.type;
      const value = _a.value;
      switch (type) {
        case 'year': {
          date.YYYY = value;
          break;
        }
        case 'month': {
          date.MM = value;
          break;
        }
        case 'day': {
          date.DD = value;
          break;
        }
        case 'hour': {
          date.HH = value === '24' ? '00' : value;
          break;
        }
        case 'minute': {
          date.mm = value;
          break;
        }
        case 'second': {
          date.ss = value;
          break;
        }
      }
    });
    return format.replace(/YYYY|MM|DD|HH|mm|ss/g, function (key) {
      return date[key];
    });
  }
  function formatPrecision(value, precision) {
    const v = +value;
    if (isNumber(v)) {
      return v.toFixed(precision !== null && precision !== void 0 ? precision : 2);
    }
    return ''.concat(value);
  }
  function formatBigNumber(value) {
    const v = +value;
    if (isNumber(v)) {
      if (v > 1000000000) {
        return ''.concat(+(v / 1000000000).toFixed(3), 'B');
      }
      if (v > 1000000) {
        return ''.concat(+(v / 1000000).toFixed(3), 'M');
      }
      if (v > 1000) {
        return ''.concat(+(v / 1000).toFixed(3), 'K');
      }
    }
    return ''.concat(value);
  }
  function formatThousands(value, sign) {
    const vl = ''.concat(value);
    if (sign.length === 0) {
      return vl;
    }
    if (vl.includes('.')) {
      const arr = vl.split('.');
      return ''
        .concat(
          arr[0].replace(/(\d)(?=(\d{3})+$)/g, function ($1) {
            return ''.concat($1).concat(sign);
          }),
          '.'
        )
        .concat(arr[1]);
    }
    return vl.replace(/(\d)(?=(\d{3})+$)/g, function ($1) {
      return ''.concat($1).concat(sign);
    });
  }
  function formatFoldDecimal(value, threshold) {
    const vl = ''.concat(value);
    const reg = new RegExp(`\\.0{${threshold},}[1-9][0-9]*$`);
    if (reg.test(vl)) {
      const result = vl.split('.');
      const v = result[result.length - 1];
      const match = v.match(/0*/);
      if (isValid(match)) {
        const count = match[0].length;
        result[result.length - 1] = v.replace(/0*/, '0{'.concat(count, '}'));
        return result.join('.');
      }
    }
    return vl;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  let measureCtx;
  /**
   * Get pixel ratio
   * @param canvas
   * @returns {number}
   */
  function getPixelRatio(canvas) {
    let _a;
    let _b;
    let _c;
    return (_c =
      (_b = (_a = canvas.ownerDocument) === null || _a === void 0 ? void 0 : _a.defaultView) === null || _b === void 0
        ? void 0
        : _b.devicePixelRatio) !== null && _c !== void 0
      ? _c
      : 1;
  }
  function createFont(size, weight, family) {
    return ''
      .concat(weight !== null && weight !== void 0 ? weight : 'normal', ' ')
      .concat(size !== null && size !== void 0 ? size : 12, 'px ')
      .concat(family !== null && family !== void 0 ? family : 'Helvetica Neue');
  }
  /**
   * Measure the width of text
   * @param text
   * @returns {number}
   */
  function calcTextWidth(text, size, weight, family) {
    if (!isValid(measureCtx)) {
      const canvas = document.createElement('canvas');
      const pixelRatio = getPixelRatio(canvas);
      measureCtx = canvas.getContext('2d');
      measureCtx.scale(pixelRatio, pixelRatio);
    }
    measureCtx.font = createFont(size, weight, family);
    return Math.round(measureCtx.measureText(text).width);
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  exports.ActionType = void 0;
  (function (ActionType) {
    ActionType.OnDataReady = 'onDataReady';
    ActionType.OnZoom = 'onZoom';
    ActionType.OnScroll = 'onScroll';
    ActionType.OnVisibleRangeChange = 'onVisibleRangeChange';
    ActionType.OnTooltipIconClick = 'onTooltipIconClick';
    ActionType.OnCrosshairChange = 'onCrosshairChange';
    ActionType.OnCandleBarClick = 'onCandleBarClick';
    ActionType.OnPaneDrag = 'onPaneDrag';
  })((exports.ActionType ||= {}));
  const Delegate = /** @class */ (function () {
    function Delegate() {
      this._callbacks = [];
    }
    Delegate.prototype.subscribe = function (callback) {
      let _a;
      const index = (_a = this._callbacks.indexOf(callback)) !== null && _a !== void 0 ? _a : -1;
      if (index < 0) {
        this._callbacks.push(callback);
      }
    };
    Delegate.prototype.unsubscribe = function (callback) {
      let _a;
      if (isFunction(callback)) {
        const index = (_a = this._callbacks.indexOf(callback)) !== null && _a !== void 0 ? _a : -1;
        if (index > -1) {
          this._callbacks.splice(index, 1);
        }
      } else {
        this._callbacks = [];
      }
    };
    Delegate.prototype.execute = function (data) {
      this._callbacks.forEach(function (callback) {
        callback(data);
      });
    };
    Delegate.prototype.isEmpty = function () {
      return this._callbacks.length === 0;
    };
    return Delegate;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  exports.IndicatorSeries = void 0;
  (function (IndicatorSeries) {
    IndicatorSeries.Normal = 'normal';
    IndicatorSeries.Price = 'price';
    IndicatorSeries.Volume = 'volume';
  })((exports.IndicatorSeries ||= {}));
  function eachFigures(kLineDataList, indicator, dataIndex, defaultStyles, eachFigureCallback) {
    const result = indicator.result;
    const figures = indicator.figures;
    const styles = indicator.styles;
    const circleStyles = formatValue(styles, 'circles', defaultStyles.circles);
    const circleStyleCount = circleStyles.length;
    const barStyles = formatValue(styles, 'bars', defaultStyles.bars);
    const barStyleCount = barStyles.length;
    const lineStyles = formatValue(styles, 'lines', defaultStyles.lines);
    const lineStyleCount = lineStyles.length;
    let circleCount = 0;
    let barCount = 0;
    let lineCount = 0;
    let defaultFigureStyles;
    let figureIndex = 0;
    figures.forEach(function (figure) {
      let _a;
      switch (figure.type) {
        case 'circle': {
          figureIndex = circleCount;
          const styles_1 = circleStyles[circleCount % circleStyleCount];
          defaultFigureStyles = { ...styles_1, color: styles_1.noChangeColor };
          circleCount++;
          break;
        }
        case 'bar': {
          figureIndex = barCount;
          const styles_2 = barStyles[barCount % barStyleCount];
          defaultFigureStyles = { ...styles_2, color: styles_2.noChangeColor };
          barCount++;
          break;
        }
        case 'line': {
          figureIndex = lineCount;
          defaultFigureStyles = lineStyles[lineCount % lineStyleCount];
          lineCount++;
          break;
        }
      }
      if (isValid(defaultFigureStyles)) {
        const cbData = {
          prev: { kLineData: kLineDataList[dataIndex - 1], indicatorData: result[dataIndex - 1] },
          current: { kLineData: kLineDataList[dataIndex], indicatorData: result[dataIndex] },
          next: { kLineData: kLineDataList[dataIndex + 1], indicatorData: result[dataIndex + 1] }
        };
        const ss =
          (_a = figure.styles) === null || _a === void 0 ? void 0 : _a.call(figure, cbData, indicator, defaultStyles);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        eachFigureCallback(figure, { ...defaultFigureStyles, ...ss }, figureIndex);
      }
    });
  }
  const IndicatorImp = /** @class */ (function () {
    function IndicatorImp(indicator) {
      this.result = [];
      this._precisionFlag = false;
      const name = indicator.name;
      const shortName = indicator.shortName;
      const series = indicator.series;
      const calcParams = indicator.calcParams;
      const figures = indicator.figures;
      const precision = indicator.precision;
      const shouldOhlc = indicator.shouldOhlc;
      const shouldFormatBigNumber = indicator.shouldFormatBigNumber;
      const visible = indicator.visible;
      const zLevel = indicator.zLevel;
      const minValue = indicator.minValue;
      const maxValue = indicator.maxValue;
      const styles = indicator.styles;
      const extendData = indicator.extendData;
      const regenerateFigures = indicator.regenerateFigures;
      const createTooltipDataSource = indicator.createTooltipDataSource;
      const draw = indicator.draw;
      this.name = name;
      this.shortName = shortName !== null && shortName !== void 0 ? shortName : name;
      this.series = series !== null && series !== void 0 ? series : exports.IndicatorSeries.Normal;
      this.precision = precision !== null && precision !== void 0 ? precision : 4;
      this.calcParams = calcParams !== null && calcParams !== void 0 ? calcParams : [];
      this.figures = figures !== null && figures !== void 0 ? figures : [];
      this.shouldOhlc = shouldOhlc !== null && shouldOhlc !== void 0 ? shouldOhlc : false;
      this.shouldFormatBigNumber =
        shouldFormatBigNumber !== null && shouldFormatBigNumber !== void 0 ? shouldFormatBigNumber : false;
      this.visible = visible !== null && visible !== void 0 ? visible : true;
      this.zLevel = zLevel !== null && zLevel !== void 0 ? zLevel : 0;
      this.minValue = minValue !== null && minValue !== void 0 ? minValue : null;
      this.maxValue = maxValue !== null && maxValue !== void 0 ? maxValue : null;
      this.styles = clone(styles !== null && styles !== void 0 ? styles : {});
      this.extendData = extendData;
      this.regenerateFigures = regenerateFigures !== null && regenerateFigures !== void 0 ? regenerateFigures : null;
      this.createTooltipDataSource =
        createTooltipDataSource !== null && createTooltipDataSource !== void 0 ? createTooltipDataSource : null;
      this.draw = draw !== null && draw !== void 0 ? draw : null;
    }
    IndicatorImp.prototype.setShortName = function (shortName) {
      if (this.shortName !== shortName) {
        this.shortName = shortName;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setSeries = function (series) {
      if (this.series !== series) {
        this.series = series;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setPrecision = function (precision, flag) {
      const f = flag !== null && flag !== void 0 ? flag : false;
      const optimalPrecision = Math.floor(precision);
      if (optimalPrecision !== this.precision && precision >= 0 && (!f || (f && !this._precisionFlag))) {
        this.precision = optimalPrecision;
        if (!f) {
          this._precisionFlag = true;
        }
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setCalcParams = function (params) {
      let _a;
      let _b;
      this.calcParams = params;
      this.figures =
        (_b = (_a = this.regenerateFigures) === null || _a === void 0 ? void 0 : _a.call(this, params)) !== null &&
        _b !== void 0
          ? _b
          : this.figures;
      return true;
    };
    IndicatorImp.prototype.setShouldOhlc = function (shouldOhlc) {
      if (this.shouldOhlc !== shouldOhlc) {
        this.shouldOhlc = shouldOhlc;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setShouldFormatBigNumber = function (shouldFormatBigNumber) {
      if (this.shouldFormatBigNumber !== shouldFormatBigNumber) {
        this.shouldFormatBigNumber = shouldFormatBigNumber;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setVisible = function (visible) {
      if (this.visible !== visible) {
        this.visible = visible;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setZLevel = function (zLevel) {
      if (this.zLevel !== zLevel) {
        this.zLevel = zLevel;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setStyles = function (styles) {
      merge(this.styles, styles);
      return true;
    };
    IndicatorImp.prototype.setExtendData = function (extendData) {
      if (this.extendData !== extendData) {
        this.extendData = extendData;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setFigures = function (figures) {
      if (this.figures !== figures) {
        this.figures = figures;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setMinValue = function (value) {
      if (this.minValue !== value) {
        this.minValue = value;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setMaxValue = function (value) {
      if (this.maxValue !== value) {
        this.maxValue = value;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setRegenerateFigures = function (callback) {
      if (this.regenerateFigures !== callback) {
        this.regenerateFigures = callback;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setCreateTooltipDataSource = function (callback) {
      if (this.createTooltipDataSource !== callback) {
        this.createTooltipDataSource = callback;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.setDraw = function (callback) {
      if (this.draw !== callback) {
        this.draw = callback;
        return true;
      }
      return false;
    };
    IndicatorImp.prototype.calcIndicator = function (dataList) {
      return __awaiter(this, void 0, void 0, function () {
        let result;
        return __generator(this, function (_a) {
          switch (_a.label) {
            case 0:
              _a.trys.push([0, 2, , 3]);
              return [4 /* yield */, this.calc(dataList, this)];
            case 1:
              result = _a.sent();
              this.result = result;
              return [2 /* return */, true];
            case 2:
              _a.sent();
              return [2 /* return */, false];
            case 3:
              return [2 /* return */];
          }
        });
      });
    };
    IndicatorImp.extend = function (template) {
      const Custom = /** @class */ (function (_super) {
        __extends(Custom, _super);
        function Custom() {
          return _super.call(this, template) || this;
        }
        Custom.prototype.calc = function (dataList, indicator) {
          return template.calc(dataList, indicator);
        };
        return Custom;
      })(IndicatorImp);
      return Custom;
    };
    return IndicatorImp;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  exports.OverlayMode = void 0;
  (function (OverlayMode) {
    OverlayMode.Normal = 'normal';
    OverlayMode.WeakMagnet = 'weak_magnet';
    OverlayMode.StrongMagnet = 'strong_magnet';
  })((exports.OverlayMode ||= {}));
  function getAllOverlayFigureIgnoreEventTypes() {
    return [
      'mouseClickEvent',
      'mouseDoubleClickEvent',
      'mouseRightClickEvent',
      'tapEvent',
      'doubleTapEvent',
      'mouseDownEvent',
      'touchStartEvent',
      'mouseMoveEvent',
      'touchMoveEvent'
    ];
  }
  const OVERLAY_DRAW_STEP_START = 1;
  const OVERLAY_DRAW_STEP_FINISHED = -1;
  const OVERLAY_ID_PREFIX = 'overlay_';
  const OVERLAY_FIGURE_KEY_PREFIX = 'overlay_figure_';
  const OVERLAY_ACTIVE_Z_LEVEL = Number.MAX_SAFE_INTEGER;
  const OverlayImp = /** @class */ (function () {
    function OverlayImp(overlay) {
      this.currentStep = OVERLAY_DRAW_STEP_START;
      this.points = [];
      this._prevPressedPoint = null;
      this._prevPressedPoints = [];
      const mode = overlay.mode;
      const modeSensitivity = overlay.modeSensitivity;
      const extendData = overlay.extendData;
      const styles = overlay.styles;
      const name = overlay.name;
      const totalStep = overlay.totalStep;
      const lock = overlay.lock;
      const visible = overlay.visible;
      const zLevel = overlay.zLevel;
      const needDefaultPointFigure = overlay.needDefaultPointFigure;
      const needDefaultXAxisFigure = overlay.needDefaultXAxisFigure;
      const needDefaultYAxisFigure = overlay.needDefaultYAxisFigure;
      const createPointFigures = overlay.createPointFigures;
      const createXAxisFigures = overlay.createXAxisFigures;
      const createYAxisFigures = overlay.createYAxisFigures;
      const performEventPressedMove = overlay.performEventPressedMove;
      const performEventMoveForDrawing = overlay.performEventMoveForDrawing;
      const onDrawStart = overlay.onDrawStart;
      const onDrawing = overlay.onDrawing;
      const onDrawEnd = overlay.onDrawEnd;
      const onClick = overlay.onClick;
      const onDoubleClick = overlay.onDoubleClick;
      const onRightClick = overlay.onRightClick;
      const onPressedMoveStart = overlay.onPressedMoveStart;
      const onPressedMoving = overlay.onPressedMoving;
      const onPressedMoveEnd = overlay.onPressedMoveEnd;
      const onMouseEnter = overlay.onMouseEnter;
      const onMouseLeave = overlay.onMouseLeave;
      const onRemoved = overlay.onRemoved;
      const onSelected = overlay.onSelected;
      const onDeselected = overlay.onDeselected;
      this.name = name;
      this.totalStep = !isNumber(totalStep) || totalStep < 2 ? 1 : totalStep;
      this.lock = lock !== null && lock !== void 0 ? lock : false;
      this.visible = visible !== null && visible !== void 0 ? visible : true;
      this.zLevel = zLevel !== null && zLevel !== void 0 ? zLevel : 0;
      this.needDefaultPointFigure =
        needDefaultPointFigure !== null && needDefaultPointFigure !== void 0 ? needDefaultPointFigure : false;
      this.needDefaultXAxisFigure =
        needDefaultXAxisFigure !== null && needDefaultXAxisFigure !== void 0 ? needDefaultXAxisFigure : false;
      this.needDefaultYAxisFigure =
        needDefaultYAxisFigure !== null && needDefaultYAxisFigure !== void 0 ? needDefaultYAxisFigure : false;
      this.mode = mode !== null && mode !== void 0 ? mode : exports.OverlayMode.Normal;
      this.modeSensitivity = modeSensitivity !== null && modeSensitivity !== void 0 ? modeSensitivity : 8;
      this.extendData = extendData;
      this.styles = clone(styles !== null && styles !== void 0 ? styles : {});
      this.createPointFigures =
        createPointFigures !== null && createPointFigures !== void 0 ? createPointFigures : null;
      this.createXAxisFigures =
        createXAxisFigures !== null && createXAxisFigures !== void 0 ? createXAxisFigures : null;
      this.createYAxisFigures =
        createYAxisFigures !== null && createYAxisFigures !== void 0 ? createYAxisFigures : null;
      this.performEventPressedMove =
        performEventPressedMove !== null && performEventPressedMove !== void 0 ? performEventPressedMove : null;
      this.performEventMoveForDrawing =
        performEventMoveForDrawing !== null && performEventMoveForDrawing !== void 0
          ? performEventMoveForDrawing
          : null;
      this.onDrawStart = onDrawStart !== null && onDrawStart !== void 0 ? onDrawStart : null;
      this.onDrawing = onDrawing !== null && onDrawing !== void 0 ? onDrawing : null;
      this.onDrawEnd = onDrawEnd !== null && onDrawEnd !== void 0 ? onDrawEnd : null;
      this.onClick = onClick !== null && onClick !== void 0 ? onClick : null;
      this.onDoubleClick = onDoubleClick !== null && onDoubleClick !== void 0 ? onDoubleClick : null;
      this.onRightClick = onRightClick !== null && onRightClick !== void 0 ? onRightClick : null;
      this.onPressedMoveStart =
        onPressedMoveStart !== null && onPressedMoveStart !== void 0 ? onPressedMoveStart : null;
      this.onPressedMoving = onPressedMoving !== null && onPressedMoving !== void 0 ? onPressedMoving : null;
      this.onPressedMoveEnd = onPressedMoveEnd !== null && onPressedMoveEnd !== void 0 ? onPressedMoveEnd : null;
      this.onMouseEnter = onMouseEnter !== null && onMouseEnter !== void 0 ? onMouseEnter : null;
      this.onMouseLeave = onMouseLeave !== null && onMouseLeave !== void 0 ? onMouseLeave : null;
      this.onRemoved = onRemoved !== null && onRemoved !== void 0 ? onRemoved : null;
      this.onSelected = onSelected !== null && onSelected !== void 0 ? onSelected : null;
      this.onDeselected = onDeselected !== null && onDeselected !== void 0 ? onDeselected : null;
    }
    OverlayImp.prototype.setId = function (id) {
      if (!isString(this.id)) {
        this.id = id;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setGroupId = function (groupId) {
      if (!isString(this.groupId)) {
        this.groupId = groupId;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setPaneId = function (paneId) {
      this.paneId = paneId;
    };
    OverlayImp.prototype.setExtendData = function (extendData) {
      if (extendData !== this.extendData) {
        this.extendData = extendData;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setStyles = function (styles) {
      merge(this.styles, styles);
      return true;
    };
    OverlayImp.prototype.setPoints = function (points) {
      if (points.length > 0) {
        let repeatTotalStep = void 0;
        this.points = __spreadArray([], __read(points), false);
        if (points.length >= this.totalStep - 1) {
          this.currentStep = OVERLAY_DRAW_STEP_FINISHED;
          repeatTotalStep = this.totalStep - 1;
        } else {
          this.currentStep = points.length + 1;
          repeatTotalStep = points.length;
        }
        // Prevent wrong drawing due to wrong points
        if (this.performEventMoveForDrawing !== null) {
          for (let i = 0; i < repeatTotalStep; i++) {
            this.performEventMoveForDrawing({
              currentStep: i + 2,
              mode: this.mode,
              points: this.points,
              performPointIndex: i,
              performPoint: this.points[i]
            });
          }
        }
        if (this.currentStep === OVERLAY_DRAW_STEP_FINISHED && this.performEventPressedMove !== null) {
          this.performEventPressedMove({
            currentStep: this.currentStep,
            mode: this.mode,
            points: this.points,
            performPointIndex: this.points.length - 1,
            performPoint: this.points[this.points.length - 1]
          });
        }
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setLock = function (lock) {
      if (this.lock !== lock) {
        this.lock = lock;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setVisible = function (visible) {
      if (this.visible !== visible) {
        this.visible = visible;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setZLevel = function (zLevel) {
      if (this.zLevel !== zLevel) {
        this.zLevel = zLevel;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setMode = function (mode) {
      if (this.mode !== mode) {
        this.mode = mode;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setModeSensitivity = function (modeSensitivity) {
      if (this.modeSensitivity !== modeSensitivity) {
        this.modeSensitivity = modeSensitivity;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnDrawStartCallback = function (callback) {
      if (this.onDrawStart !== callback) {
        this.onDrawStart = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnDrawingCallback = function (callback) {
      if (this.onDrawing !== callback) {
        this.onDrawing = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnDrawEndCallback = function (callback) {
      if (this.onDrawEnd !== callback) {
        this.onDrawEnd = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnClickCallback = function (callback) {
      if (this.onClick !== callback) {
        this.onClick = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnDoubleClickCallback = function (callback) {
      if (this.onDoubleClick !== callback) {
        this.onDoubleClick = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnRightClickCallback = function (callback) {
      if (this.onRightClick !== callback) {
        this.onRightClick = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnPressedMoveStartCallback = function (callback) {
      if (this.onPressedMoveStart !== callback) {
        this.onPressedMoveStart = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnPressedMovingCallback = function (callback) {
      if (this.onPressedMoving !== callback) {
        this.onPressedMoving = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnPressedMoveEndCallback = function (callback) {
      if (this.onPressedMoveEnd !== callback) {
        this.onPressedMoveEnd = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnMouseEnterCallback = function (callback) {
      if (this.onMouseEnter !== callback) {
        this.onMouseEnter = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnMouseLeaveCallback = function (callback) {
      if (this.onMouseLeave !== callback) {
        this.onMouseLeave = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnRemovedCallback = function (callback) {
      if (this.onRemoved !== callback) {
        this.onRemoved = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnSelectedCallback = function (callback) {
      if (this.onSelected !== callback) {
        this.onSelected = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.setOnDeselectedCallback = function (callback) {
      if (this.onDeselected !== callback) {
        this.onDeselected = callback;
        return true;
      }
      return false;
    };
    OverlayImp.prototype.nextStep = function () {
      if (this.currentStep === this.totalStep - 1) {
        this.currentStep = OVERLAY_DRAW_STEP_FINISHED;
      } else {
        this.currentStep++;
      }
    };
    OverlayImp.prototype.forceComplete = function () {
      this.currentStep = OVERLAY_DRAW_STEP_FINISHED;
    };
    OverlayImp.prototype.isDrawing = function () {
      return this.currentStep !== OVERLAY_DRAW_STEP_FINISHED;
    };
    OverlayImp.prototype.isStart = function () {
      return this.currentStep === OVERLAY_DRAW_STEP_START;
    };
    OverlayImp.prototype.eventMoveForDrawing = function (point) {
      let _a;
      const pointIndex = this.currentStep - 1;
      const newPoint = {};
      if (isNumber(point.timestamp)) {
        newPoint.timestamp = point.timestamp;
      }
      if (isNumber(point.dataIndex)) {
        newPoint.dataIndex = point.dataIndex;
      }
      if (isNumber(point.value)) {
        newPoint.value = point.value;
      }
      this.points[pointIndex] = newPoint;
      (_a = this.performEventMoveForDrawing) === null || _a === void 0
        ? void 0
        : _a.call(this, {
            currentStep: this.currentStep,
            mode: this.mode,
            points: this.points,
            performPointIndex: pointIndex,
            performPoint: newPoint
          });
    };
    OverlayImp.prototype.eventPressedPointMove = function (point, pointIndex) {
      let _a;
      if (isNumber(point.dataIndex)) {
        this.points[pointIndex].dataIndex = point.dataIndex;
        this.points[pointIndex].timestamp = point.timestamp;
      }
      if (isNumber(point.value)) {
        this.points[pointIndex].value = point.value;
      }
      (_a = this.performEventPressedMove) === null || _a === void 0
        ? void 0
        : _a.call(this, {
            currentStep: this.currentStep,
            points: this.points,
            mode: this.mode,
            performPointIndex: pointIndex,
            performPoint: this.points[pointIndex]
          });
    };
    OverlayImp.prototype.startPressedMove = function (point) {
      this._prevPressedPoint = { ...point };
      this._prevPressedPoints = clone(this.points);
    };
    OverlayImp.prototype.eventPressedOtherMove = function (point, timeScaleStore) {
      if (this._prevPressedPoint !== null) {
        let difDataIndex_1;
        if (isNumber(point.dataIndex) && isNumber(this._prevPressedPoint.dataIndex)) {
          difDataIndex_1 = point.dataIndex - this._prevPressedPoint.dataIndex;
        }
        let difValue_1;
        if (isNumber(point.value) && isNumber(this._prevPressedPoint.value)) {
          difValue_1 = point.value - this._prevPressedPoint.value;
        }
        this.points = this._prevPressedPoints.map(function (p) {
          let _a;
          if (isNumber(p.timestamp)) {
            p.dataIndex = timeScaleStore.timestampToDataIndex(p.timestamp);
          }
          const newPoint = { ...p };
          if (isNumber(difDataIndex_1) && isNumber(p.dataIndex)) {
            newPoint.dataIndex = p.dataIndex + difDataIndex_1;
            newPoint.timestamp =
              (_a = timeScaleStore.dataIndexToTimestamp(newPoint.dataIndex)) !== null && _a !== void 0 ? _a : undefined;
          }
          if (isNumber(difValue_1) && isNumber(p.value)) {
            newPoint.value = p.value + difValue_1;
          }
          return newPoint;
        });
      }
    };
    OverlayImp.extend = function (template) {
      const Custom = /** @class */ (function (_super) {
        __extends(Custom, _super);
        function Custom() {
          return _super.call(this, template) || this;
        }
        return Custom;
      })(OverlayImp);
      return Custom;
    };
    return OverlayImp;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  exports.FormatDateType = void 0;
  (function (FormatDateType) {
    FormatDateType[(FormatDateType.Tooltip = 0)] = 'Tooltip';
    FormatDateType[(FormatDateType.Crosshair = 1)] = 'Crosshair';
    FormatDateType[(FormatDateType.XAxis = 2)] = 'XAxis';
  })((exports.FormatDateType ||= {}));
  function getDefaultCustomApi() {
    return {
      formatDate,
      formatBigNumber
    };
  }
  const defaultLocale = 'en-US';

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const DEFAULT_REQUEST_ID = -1;
  function requestAnimationFrame(fn) {
    if (isFunction(window.requestAnimationFrame)) {
      return window.requestAnimationFrame(fn);
    }
    return window.setTimeout(fn, 20);
  }
  function cancelAnimationFrame(id) {
    if (isFunction(window.cancelAnimationFrame)) {
      window.cancelAnimationFrame(id);
    } else {
      window.clearTimeout(id);
    }
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const Animation = /** @class */ (function () {
    function Animation(options) {
      this._options = { duration: 500, iterationCount: 1 };
      this._currentIterationCount = 0;
      this._running = false;
      this._time = 0;
      merge(this._options, options);
    }
    Animation.prototype._loop = function () {
      const _this = this;
      this._running = true;
      const step = function () {
        let _a;
        if (_this._running) {
          const diffTime = new Date().getTime() - _this._time;
          if (diffTime < _this._options.duration) {
            (_a = _this._doFrameCallback) === null || _a === void 0 ? void 0 : _a.call(_this, diffTime);
            requestAnimationFrame(step);
          } else {
            _this.stop();
            _this._currentIterationCount++;
            if (_this._currentIterationCount < _this._options.iterationCount) {
              _this.start();
            }
          }
        }
      };
      requestAnimationFrame(step);
    };
    Animation.prototype.doFrame = function (callback) {
      this._doFrameCallback = callback;
      return this;
    };
    Animation.prototype.setDuration = function (duration) {
      this._options.duration = duration;
      return this;
    };
    Animation.prototype.setIterationCount = function (iterationCount) {
      this._options.iterationCount = iterationCount;
      return this;
    };
    Animation.prototype.start = function () {
      if (!this._running) {
        this._time = new Date().getTime();
        this._loop();
      }
    };
    Animation.prototype.stop = function () {
      let _a;
      if (this._running) {
        (_a = this._doFrameCallback) === null || _a === void 0 ? void 0 : _a.call(this, this._options.duration);
      }
      this._running = false;
    };
    return Animation;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  let baseId = 1;
  let prevIdTimestamp = new Date().getTime();
  function createId(prefix) {
    const timestamp = new Date().getTime();
    if (timestamp === prevIdTimestamp) {
      ++baseId;
    } else {
      baseId = 1;
    }
    prevIdTimestamp = timestamp;
    return ''
      .concat(prefix !== null && prefix !== void 0 ? prefix : '')
      .concat(timestamp, '_')
      .concat(baseId);
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * Create dom
   * @param tagName
   * @param styles
   * @return {*}
   */
  function createDom(tagName, styles) {
    let _a;
    const dom = document.createElement(tagName);
    const s = styles !== null && styles !== void 0 ? styles : {};
    for (const key in s) {
      dom.style[key] = (_a = s[key]) !== null && _a !== void 0 ? _a : '';
    }
    return dom;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * Binary search for the nearest result
   * @param dataList
   * @param valueKey
   * @param targetValue
   * @return {number}
   */
  function binarySearchNearest(dataList, valueKey, targetValue) {
    let left = 0;
    let right = 0;
    for (right = dataList.length - 1; left !== right; ) {
      const midIndex = Math.floor((right + left) / 2);
      const mid = right - left;
      const midValue = dataList[midIndex][valueKey];
      if (targetValue === dataList[left][valueKey]) {
        return left;
      }
      if (targetValue === dataList[right][valueKey]) {
        return right;
      }
      if (targetValue === midValue) {
        return midIndex;
      }
      if (targetValue > midValue) {
        left = midIndex;
      } else {
        right = midIndex;
      }
      if (mid <= 2) {
        break;
      }
    }
    return left;
  }
  /**
   * 优化数字
   * @param value
   * @return {number|number}
   */
  function nice(value) {
    const exponent = Math.floor(log10(value));
    const exp10 = index10(exponent);
    const f = value / exp10; // 1 <= f < 10
    let nf = 0;
    if (f < 1.5) {
      nf = 1;
    } else if (f < 2.5) {
      nf = 2;
    } else if (f < 3.5) {
      nf = 3;
    } else if (f < 4.5) {
      nf = 4;
    } else if (f < 5.5) {
      nf = 5;
    } else if (f < 6.5) {
      nf = 6;
    } else {
      nf = 8;
    }
    value = nf * exp10;
    return exponent >= -20 ? +value.toFixed(exponent < 0 ? -exponent : 0) : value;
  }
  /**
   * 四舍五入
   * @param value
   * @param precision
   * @return {number}
   */
  function round(value, precision) {
    if (precision == null) {
      precision = 10;
    }
    precision = Math.min(Math.max(0, precision), 20);
    const v = (+value).toFixed(precision);
    return +v;
  }
  /**
   * 获取小数位数
   * @param value
   * @return {number|number}
   */
  function getPrecision(value) {
    const str = value.toString();
    const eIndex = str.indexOf('e');
    if (eIndex > 0) {
      const precision = +str.slice(eIndex + 1);
      return precision < 0 ? -precision : 0;
    }
    const dotIndex = str.indexOf('.');
    return dotIndex < 0 ? 0 : str.length - 1 - dotIndex;
  }
  function getMaxMin(dataList, maxKey, minKey) {
    const maxMin = [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
    dataList.forEach(function (data) {
      let _a;
      let _b;
      maxMin[0] = Math.max((_a = data[maxKey]) !== null && _a !== void 0 ? _a : data, maxMin[0]);
      maxMin[1] = Math.min((_b = data[minKey]) !== null && _b !== void 0 ? _b : data, maxMin[1]);
    });
    return maxMin;
  }
  /**
   * 10为底的对数函数
   * @param value
   * @return {number}
   */
  function log10(value) {
    return Math.log(value) / Math.log(10);
  }
  /**
   * 10的指数函数
   * @param value
   * @return {number}
   */
  function index10(value) {
    return 10 ** value;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  let LoadDataType;
  (function (LoadDataType) {
    LoadDataType.Init = 'init';
    LoadDataType.Forward = 'forward';
    LoadDataType.Backward = 'backward';
  })((LoadDataType ||= {}));

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function getDefaultVisibleRange() {
    return { from: 0, to: 0, realFrom: 0, realTo: 0 };
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const BarSpaceLimitConstants = {
    MIN: 1,
    MAX: 50
  };
  const DEFAULT_BAR_SPACE = 8;
  const DEFAULT_OFFSET_RIGHT_DISTANCE = 80;
  const GAP_BAR_SPACE_RATIO = 0.88;
  const SCALE_MULTIPLIER = 10;
  const TimeScaleStore = /** @class */ (function () {
    function TimeScaleStore(chartStore) {
      /**
       * Time format
       */
      this._dateTimeFormat = this._buildDateTimeFormat();
      /**
       * Scale enabled flag
       */
      this._zoomEnabled = true;
      /**
       * Scroll enabled flag
       */
      this._scrollEnabled = true;
      /**
       * Total space of drawing area
       */
      this._totalBarSpace = 0;
      /**
       * Space occupied by a single piece of data
       */
      this._barSpace = DEFAULT_BAR_SPACE;
      /**
       * Distance from the last data to the right of the drawing area
       */
      this._offsetRightDistance = DEFAULT_OFFSET_RIGHT_DISTANCE;
      /**
       * The number of bar to the right of the drawing area from the last data when scrolling starts
       */
      this._startLastBarRightSideDiffBarCount = 0;
      /**
       * Scroll limit role
       */
      this._scrollLimitRole = 0 /* ScrollLimitRole.BarCount */;
      /**
       * Scroll to the leftmost and rightmost visible bar
       */
      this._minVisibleBarCount = { left: 2, right: 2 };
      /**
       * Scroll to the leftmost and rightmost distance
       */
      this._maxOffsetDistance = { left: 50, right: 50 };
      /**
       * Start and end points of visible area data index
       */
      this._visibleRange = getDefaultVisibleRange();
      this._chartStore = chartStore;
      this._gapBarSpace = this._calcGapBarSpace();
      this._lastBarRightSideDiffBarCount = this._offsetRightDistance / this._barSpace;
    }
    TimeScaleStore.prototype._calcGapBarSpace = function () {
      let gapBarSpace;
      if (this._barSpace > 3) {
        gapBarSpace = Math.floor(this._barSpace * GAP_BAR_SPACE_RATIO);
      } else {
        gapBarSpace = Math.floor(this._barSpace);
        if (gapBarSpace === this._barSpace) {
          gapBarSpace--;
        }
      }
      if (gapBarSpace % 2 === 0) {
        gapBarSpace--;
      }
      gapBarSpace = Math.max(1, gapBarSpace);
      return gapBarSpace;
    };
    /**
     * adjust visible range
     */
    TimeScaleStore.prototype.adjustVisibleRange = function () {
      let _a;
      let _b;
      const dataList = this._chartStore.getDataList();
      const totalBarCount = dataList.length;
      const visibleBarCount = this._totalBarSpace / this._barSpace;
      let leftMinVisibleBarCount;
      let rightMinVisibleBarCount;
      if (this._scrollLimitRole === 1 /* ScrollLimitRole.Distance */) {
        leftMinVisibleBarCount = (this._totalBarSpace - this._maxOffsetDistance.right) / this._barSpace;
        rightMinVisibleBarCount = (this._totalBarSpace - this._maxOffsetDistance.left) / this._barSpace;
      } else {
        leftMinVisibleBarCount = this._minVisibleBarCount.left;
        rightMinVisibleBarCount = this._minVisibleBarCount.right;
      }
      leftMinVisibleBarCount = Math.max(0, leftMinVisibleBarCount);
      rightMinVisibleBarCount = Math.max(0, rightMinVisibleBarCount);
      const maxRightOffsetBarCount = visibleBarCount - Math.min(leftMinVisibleBarCount, totalBarCount);
      if (this._lastBarRightSideDiffBarCount > maxRightOffsetBarCount) {
        this._lastBarRightSideDiffBarCount = maxRightOffsetBarCount;
      }
      const minRightOffsetBarCount = -totalBarCount + Math.min(rightMinVisibleBarCount, totalBarCount);
      if (this._lastBarRightSideDiffBarCount < minRightOffsetBarCount) {
        this._lastBarRightSideDiffBarCount = minRightOffsetBarCount;
      }
      let to = Math.round(this._lastBarRightSideDiffBarCount + totalBarCount + 0.5);
      const realTo = to;
      if (to > totalBarCount) {
        to = totalBarCount;
      }
      let from = Math.round(to - visibleBarCount) - 1;
      if (from < 0) {
        from = 0;
      }
      const realFrom =
        this._lastBarRightSideDiffBarCount > 0
          ? Math.round(totalBarCount + this._lastBarRightSideDiffBarCount - visibleBarCount) - 1
          : from;
      this._visibleRange = { from, to, realFrom, realTo };
      this._chartStore.getActionStore().execute(exports.ActionType.OnVisibleRangeChange, this._visibleRange);
      this._chartStore.adjustVisibleDataList();
      // More processing and loading, more loading if there are callback methods and no data is being loaded
      if (from === 0) {
        const firstData = dataList[0];
        this._chartStore.executeLoadMoreCallback(
          (_a = firstData === null || firstData === void 0 ? void 0 : firstData.timestamp) !== null && _a !== void 0
            ? _a
            : null
        );
        this._chartStore.executeLoadDataCallback({
          type: LoadDataType.Forward,
          data: firstData !== null && firstData !== void 0 ? firstData : null
        });
      }
      if (to === totalBarCount) {
        this._chartStore.executeLoadDataCallback({
          type: LoadDataType.Backward,
          data: (_b = dataList[totalBarCount - 1]) !== null && _b !== void 0 ? _b : null
        });
      }
    };
    TimeScaleStore.prototype.getDateTimeFormat = function () {
      return this._dateTimeFormat;
    };
    TimeScaleStore.prototype._buildDateTimeFormat = function (timezone) {
      const options = {
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      };
      if (isString(timezone)) {
        options.timeZone = timezone;
      }
      let dateTimeFormat = null;
      try {
        dateTimeFormat = new Intl.DateTimeFormat('en', options);
      } catch (e) {
        logWarn('', '', 'Timezone is error!!!');
      }
      return dateTimeFormat;
    };
    TimeScaleStore.prototype.setTimezone = function (timezone) {
      const dateTimeFormat = this._buildDateTimeFormat(timezone);
      if (dateTimeFormat !== null) {
        this._dateTimeFormat = dateTimeFormat;
      }
    };
    TimeScaleStore.prototype.getTimezone = function () {
      return this._dateTimeFormat.resolvedOptions().timeZone;
    };
    TimeScaleStore.prototype.getBarSpace = function () {
      return {
        bar: this._barSpace,
        halfBar: this._barSpace / 2,
        gapBar: this._gapBarSpace,
        halfGapBar: Math.floor(this._gapBarSpace / 2)
      };
    };
    TimeScaleStore.prototype.setBarSpace = function (barSpace, adjustBeforeFunc) {
      if (
        barSpace < BarSpaceLimitConstants.MIN ||
        barSpace > BarSpaceLimitConstants.MAX ||
        this._barSpace === barSpace
      ) {
        return;
      }
      this._barSpace = barSpace;
      this._gapBarSpace = this._calcGapBarSpace();
      adjustBeforeFunc === null || adjustBeforeFunc === void 0 ? void 0 : adjustBeforeFunc();
      this.adjustVisibleRange();
      this._chartStore.getTooltipStore().recalculateCrosshair(true);
      this._chartStore.getChart().adjustPaneViewport(false, true, true, true);
    };
    TimeScaleStore.prototype.setTotalBarSpace = function (totalSpace) {
      if (this._totalBarSpace !== totalSpace) {
        this._totalBarSpace = totalSpace;
        this.adjustVisibleRange();
        this._chartStore.getTooltipStore().recalculateCrosshair(true);
      }
      return this;
    };
    TimeScaleStore.prototype.setOffsetRightDistance = function (distance, isUpdate) {
      this._offsetRightDistance =
        this._scrollLimitRole === 1 /* ScrollLimitRole.Distance */
          ? Math.min(this._maxOffsetDistance.right, distance)
          : distance;
      this._lastBarRightSideDiffBarCount = this._offsetRightDistance / this._barSpace;
      if (isUpdate !== null && isUpdate !== void 0 ? isUpdate : false) {
        this.adjustVisibleRange();
        this._chartStore.getTooltipStore().recalculateCrosshair(true);
        this._chartStore.getChart().adjustPaneViewport(false, true, true, true);
      }
      return this;
    };
    TimeScaleStore.prototype.resetOffsetRightDistance = function () {
      this.setOffsetRightDistance(this._offsetRightDistance);
    };
    TimeScaleStore.prototype.getInitialOffsetRightDistance = function () {
      return this._offsetRightDistance;
    };
    TimeScaleStore.prototype.getOffsetRightDistance = function () {
      return Math.max(0, this._lastBarRightSideDiffBarCount * this._barSpace);
    };
    TimeScaleStore.prototype.getLastBarRightSideDiffBarCount = function () {
      return this._lastBarRightSideDiffBarCount;
    };
    TimeScaleStore.prototype.setLastBarRightSideDiffBarCount = function (barCount) {
      this._lastBarRightSideDiffBarCount = barCount;
      return this;
    };
    TimeScaleStore.prototype.setMaxOffsetLeftDistance = function (distance) {
      this._scrollLimitRole = 1 /* ScrollLimitRole.Distance */;
      this._maxOffsetDistance.left = distance;
      return this;
    };
    TimeScaleStore.prototype.setMaxOffsetRightDistance = function (distance) {
      this._scrollLimitRole = 1 /* ScrollLimitRole.Distance */;
      this._maxOffsetDistance.right = distance;
      return this;
    };
    TimeScaleStore.prototype.setLeftMinVisibleBarCount = function (barCount) {
      this._scrollLimitRole = 0 /* ScrollLimitRole.BarCount */;
      this._minVisibleBarCount.left = barCount;
      return this;
    };
    TimeScaleStore.prototype.setRightMinVisibleBarCount = function (barCount) {
      this._scrollLimitRole = 0 /* ScrollLimitRole.BarCount */;
      this._minVisibleBarCount.right = barCount;
      return this;
    };
    TimeScaleStore.prototype.getVisibleRange = function () {
      return this._visibleRange;
    };
    TimeScaleStore.prototype.startScroll = function () {
      this._startLastBarRightSideDiffBarCount = this._lastBarRightSideDiffBarCount;
    };
    TimeScaleStore.prototype.scroll = function (distance) {
      if (!this._scrollEnabled) {
        return;
      }
      const distanceBarCount = distance / this._barSpace;
      const prevLastBarRightSideDistance = this._lastBarRightSideDiffBarCount * this._barSpace;
      this._lastBarRightSideDiffBarCount = this._startLastBarRightSideDiffBarCount - distanceBarCount;
      this.adjustVisibleRange();
      this._chartStore.getTooltipStore().recalculateCrosshair(true);
      this._chartStore.getChart().adjustPaneViewport(false, true, true, true);
      const realDistance = Math.round(
        prevLastBarRightSideDistance - this._lastBarRightSideDiffBarCount * this._barSpace
      );
      if (realDistance !== 0) {
        this._chartStore.getActionStore().execute(exports.ActionType.OnScroll, { distance: realDistance });
      }
    };
    TimeScaleStore.prototype.getDataByDataIndex = function (dataIndex) {
      let _a;
      return (_a = this._chartStore.getDataList()[dataIndex]) !== null && _a !== void 0 ? _a : null;
    };
    TimeScaleStore.prototype.coordinateToFloatIndex = function (x) {
      const dataCount = this._chartStore.getDataList().length;
      const deltaFromRight = (this._totalBarSpace - x) / this._barSpace;
      const index = dataCount + this._lastBarRightSideDiffBarCount - deltaFromRight;
      return Math.round(index * 1000000) / 1000000;
    };
    TimeScaleStore.prototype.dataIndexToTimestamp = function (dataIndex) {
      let _a;
      const data = this.getDataByDataIndex(dataIndex);
      return (_a = data === null || data === void 0 ? void 0 : data.timestamp) !== null && _a !== void 0 ? _a : null;
    };
    TimeScaleStore.prototype.timestampToDataIndex = function (timestamp) {
      const dataList = this._chartStore.getDataList();
      if (dataList.length === 0) {
        return 0;
      }
      return binarySearchNearest(dataList, 'timestamp', timestamp);
    };
    TimeScaleStore.prototype.dataIndexToCoordinate = function (dataIndex) {
      const dataCount = this._chartStore.getDataList().length;
      const deltaFromRight = dataCount + this._lastBarRightSideDiffBarCount - dataIndex;
      // return Math.floor(this._totalBarSpace - (deltaFromRight - 0.5) * this._barSpace) - 0.5
      return Math.floor(this._totalBarSpace - (deltaFromRight - 0.5) * this._barSpace);
    };
    TimeScaleStore.prototype.coordinateToDataIndex = function (x) {
      return Math.ceil(this.coordinateToFloatIndex(x)) - 1;
    };
    TimeScaleStore.prototype.zoom = function (scale, coordinate) {
      const _this = this;
      let _a;
      if (!this._zoomEnabled) {
        return;
      }
      let zoomCoordinate = coordinate !== null && coordinate !== void 0 ? coordinate : null;
      if (!isNumber(zoomCoordinate === null || zoomCoordinate === void 0 ? void 0 : zoomCoordinate.x)) {
        const crosshair = this._chartStore.getTooltipStore().getCrosshair();
        zoomCoordinate = {
          x:
            (_a = crosshair === null || crosshair === void 0 ? void 0 : crosshair.x) !== null && _a !== void 0
              ? _a
              : this._totalBarSpace / 2
        };
      }
      const x = zoomCoordinate.x;
      const floatIndex = this.coordinateToFloatIndex(x);
      const prevBarSpace = this._barSpace;
      const barSpace = this._barSpace + scale * (this._barSpace / SCALE_MULTIPLIER);
      this.setBarSpace(barSpace, function () {
        _this._lastBarRightSideDiffBarCount += floatIndex - _this.coordinateToFloatIndex(x);
      });
      const realScale = this._barSpace / prevBarSpace;
      if (realScale !== 1) {
        this._chartStore.getActionStore().execute(exports.ActionType.OnZoom, { scale: realScale });
      }
    };
    TimeScaleStore.prototype.setZoomEnabled = function (enabled) {
      this._zoomEnabled = enabled;
      return this;
    };
    TimeScaleStore.prototype.getZoomEnabled = function () {
      return this._zoomEnabled;
    };
    TimeScaleStore.prototype.setScrollEnabled = function (enabled) {
      this._scrollEnabled = enabled;
      return this;
    };
    TimeScaleStore.prototype.getScrollEnabled = function () {
      return this._scrollEnabled;
    };
    TimeScaleStore.prototype.clear = function () {
      this._visibleRange = getDefaultVisibleRange();
    };
    return TimeScaleStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * average price
   */
  const averagePrice = {
    name: 'AVP',
    shortName: 'AVP',
    series: exports.IndicatorSeries.Price,
    precision: 2,
    figures: [{ key: 'avp', title: 'AVP: ', type: 'line' }],
    calc(dataList) {
      let totalTurnover = 0;
      let totalVolume = 0;
      return dataList.map(function (kLineData) {
        let _a;
        let _b;
        const avp = {};
        const turnover =
          (_a = kLineData === null || kLineData === void 0 ? void 0 : kLineData.turnover) !== null && _a !== void 0
            ? _a
            : 0;
        const volume =
          (_b = kLineData === null || kLineData === void 0 ? void 0 : kLineData.volume) !== null && _b !== void 0
            ? _b
            : 0;
        totalTurnover += turnover;
        totalVolume += volume;
        if (totalVolume !== 0) {
          avp.avp = totalTurnover / totalVolume;
        }
        return avp;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const awesomeOscillator = {
    name: 'AO',
    shortName: 'AO',
    calcParams: [5, 34],
    figures: [
      {
        key: 'ao',
        title: 'AO: ',
        type: 'bar',
        baseValue: 0,
        styles(data, indicator, defaultStyles) {
          let _a;
          let _b;
          let _c;
          let _d;
          const prev = data.prev;
          const current = data.current;
          const prevAo =
            (_b = (_a = prev.indicatorData) === null || _a === void 0 ? void 0 : _a.ao) !== null && _b !== void 0
              ? _b
              : Number.MIN_SAFE_INTEGER;
          const currentAo =
            (_d = (_c = current.indicatorData) === null || _c === void 0 ? void 0 : _c.ao) !== null && _d !== void 0
              ? _d
              : Number.MIN_SAFE_INTEGER;
          let color;
          if (currentAo > prevAo) {
            color = formatValue(indicator.styles, 'bars[0].upColor', defaultStyles.bars[0].upColor);
          } else {
            color = formatValue(indicator.styles, 'bars[0].downColor', defaultStyles.bars[0].downColor);
          }
          const style = currentAo > prevAo ? exports.PolygonType.Stroke : exports.PolygonType.Fill;
          return { color, style, borderColor: color };
        }
      }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const maxPeriod = Math.max(params[0], params[1]);
      let shortSum = 0;
      let longSum = 0;
      let short = 0;
      let long = 0;
      return dataList.map(function (kLineData, i) {
        const ao = {};
        const middle = (kLineData.low + kLineData.high) / 2;
        shortSum += middle;
        longSum += middle;
        if (i >= params[0] - 1) {
          short = shortSum / params[0];
          var agoKLineData = dataList[i - (params[0] - 1)];
          shortSum -= (agoKLineData.low + agoKLineData.high) / 2;
        }
        if (i >= params[1] - 1) {
          long = longSum / params[1];
          var agoKLineData = dataList[i - (params[1] - 1)];
          longSum -= (agoKLineData.low + agoKLineData.high) / 2;
        }
        if (i >= maxPeriod - 1) {
          ao.ao = short - long;
        }
        return ao;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * BIAS
   * 乖离率=[(当日收盘价-N日平均价)/N日平均价]*100%
   */
  const bias = {
    name: 'BIAS',
    shortName: 'BIAS',
    calcParams: [6, 12, 24],
    figures: [
      { key: 'bias1', title: 'BIAS6: ', type: 'line' },
      { key: 'bias2', title: 'BIAS12: ', type: 'line' },
      { key: 'bias3', title: 'BIAS24: ', type: 'line' }
    ],
    regenerateFigures(params) {
      return params.map(function (p, i) {
        return { key: 'bias'.concat(i + 1), title: 'BIAS'.concat(p, ': '), type: 'line' };
      });
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      const closeSums = [];
      return dataList.map(function (kLineData, i) {
        const bias = {};
        const close = kLineData.close;
        params.forEach(function (p, index) {
          let _a;
          closeSums[index] = ((_a = closeSums[index]) !== null && _a !== void 0 ? _a : 0) + close;
          if (i >= p - 1) {
            const mean = closeSums[index] / params[index];
            bias[figures[index].key] = ((close - mean) / mean) * 100;
            closeSums[index] -= dataList[i - (p - 1)].close;
          }
        });
        return bias;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * 计算布林指标中的标准差
   * @param dataList
   * @param ma
   * @return {number}
   */
  function getBollMd(dataList, ma) {
    const dataSize = dataList.length;
    let sum = 0;
    dataList.forEach(function (data) {
      const closeMa = data.close - ma;
      sum += closeMa * closeMa;
    });
    sum = Math.abs(sum);
    return Math.sqrt(sum / dataSize);
  }
  /**
   * BOLL
   */
  const bollingerBands = {
    name: 'BOLL',
    shortName: 'BOLL',
    series: exports.IndicatorSeries.Price,
    calcParams: [20, 2],
    precision: 2,
    shouldOhlc: true,
    figures: [
      { key: 'up', title: 'UP: ', type: 'line' },
      { key: 'mid', title: 'MID: ', type: 'line' },
      { key: 'dn', title: 'DN: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const p = params[0] - 1;
      let closeSum = 0;
      return dataList.map(function (kLineData, i) {
        const close = kLineData.close;
        const boll = {};
        closeSum += close;
        if (i >= p) {
          boll.mid = closeSum / params[0];
          const md = getBollMd(dataList.slice(i - p, i + 1), boll.mid);
          boll.up = boll.mid + params[1] * md;
          boll.dn = boll.mid - params[1] * md;
          closeSum -= dataList[i - p].close;
        }
        return boll;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * BRAR
   * 默认参数是26。
   * 公式N日BR=N日内（H－CY）之和除以N日内（CY－L）之和*100，
   * 其中，H为当日最高价，L为当日最低价，CY为前一交易日的收盘价，N为设定的时间参数。
   * N日AR=(N日内（H－O）之和除以N日内（O－L）之和)*100，
   * 其中，H为当日最高价，L为当日最低价，O为当日开盘价，N为设定的时间参数
   *
   */
  const brar = {
    name: 'BRAR',
    shortName: 'BRAR',
    calcParams: [26],
    figures: [
      { key: 'br', title: 'BR: ', type: 'line' },
      { key: 'ar', title: 'AR: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let hcy = 0;
      let cyl = 0;
      let ho = 0;
      let ol = 0;
      return dataList.map(function (kLineData, i) {
        let _a;
        let _b;
        const brar = {};
        const high = kLineData.high;
        const low = kLineData.low;
        const open = kLineData.open;
        const prevClose = ((_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData).close;
        ho += high - open;
        ol += open - low;
        hcy += high - prevClose;
        cyl += prevClose - low;
        if (i >= params[0] - 1) {
          if (ol !== 0) {
            brar.ar = (ho / ol) * 100;
          } else {
            brar.ar = 0;
          }
          if (cyl !== 0) {
            brar.br = (hcy / cyl) * 100;
          } else {
            brar.br = 0;
          }
          const agoKLineData = dataList[i - (params[0] - 1)];
          const agoHigh = agoKLineData.high;
          const agoLow = agoKLineData.low;
          const agoOpen = agoKLineData.open;
          const agoPreClose = (
            (_b = dataList[i - params[0]]) !== null && _b !== void 0 ? _b : dataList[i - (params[0] - 1)]
          ).close;
          hcy -= agoHigh - agoPreClose;
          cyl -= agoPreClose - agoLow;
          ho -= agoHigh - agoOpen;
          ol -= agoOpen - agoLow;
        }
        return brar;
      });
    }
  };

  /**
   * 多空指标
   * 公式: BBI = (MA(CLOSE, M) + MA(CLOSE, N) + MA(CLOSE, O) + MA(CLOSE, P)) / 4
   *
   */
  const bullAndBearIndex = {
    name: 'BBI',
    shortName: 'BBI',
    series: exports.IndicatorSeries.Price,
    precision: 2,
    calcParams: [3, 6, 12, 24],
    shouldOhlc: true,
    figures: [{ key: 'bbi', title: 'BBI: ', type: 'line' }],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const maxPeriod = Math.max.apply(Math, __spreadArray([], __read(params), false));
      const closeSums = [];
      const mas = [];
      return dataList.map(function (kLineData, i) {
        const bbi = {};
        const close = kLineData.close;
        params.forEach(function (p, index) {
          let _a;
          closeSums[index] = ((_a = closeSums[index]) !== null && _a !== void 0 ? _a : 0) + close;
          if (i >= p - 1) {
            mas[index] = closeSums[index] / p;
            closeSums[index] -= dataList[i - (p - 1)].close;
          }
        });
        if (i >= maxPeriod - 1) {
          let maSum_1 = 0;
          mas.forEach(function (ma) {
            maSum_1 += ma;
          });
          bbi.bbi = maSum_1 / 4;
        }
        return bbi;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * CCI
   * CCI（N日）=（TP－MA）÷MD÷0.015
   * 其中，TP=（最高价+最低价+收盘价）÷3
   * MA=近N日TP价的累计之和÷N
   * MD=近N日TP - 当前MA绝对值的累计之和÷N
   *
   */
  const commodityChannelIndex = {
    name: 'CCI',
    shortName: 'CCI',
    calcParams: [20],
    figures: [{ key: 'cci', title: 'CCI: ', type: 'line' }],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const p = params[0] - 1;
      let tpSum = 0;
      const tpList = [];
      return dataList.map(function (kLineData, i) {
        const cci = {};
        const tp = (kLineData.high + kLineData.low + kLineData.close) / 3;
        tpSum += tp;
        tpList.push(tp);
        if (i >= p) {
          const maTp_1 = tpSum / params[0];
          const sliceTpList = tpList.slice(i - p, i + 1);
          let sum_1 = 0;
          sliceTpList.forEach(function (tp) {
            sum_1 += Math.abs(tp - maTp_1);
          });
          const md = sum_1 / params[0];
          cci.cci = md !== 0 ? (tp - maTp_1) / md / 0.015 : 0;
          const agoTp = (dataList[i - p].high + dataList[i - p].low + dataList[i - p].close) / 3;
          tpSum -= agoTp;
        }
        return cci;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http:*www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * MID:=REF(HIGH+LOW,1)/2;
   * CR:SUM(MAX(0,HIGH-MID),N)/SUM(MAX(0,MID-LOW),N)*100;
   * MA1:REF(MA(CR,M1),M1/2.5+1);
   * MA2:REF(MA(CR,M2),M2/2.5+1);
   * MA3:REF(MA(CR,M3),M3/2.5+1);
   * MA4:REF(MA(CR,M4),M4/2.5+1);
   * MID赋值:(昨日最高价+昨日最低价)/2
   * 输出带状能量线:0和最高价-MID的较大值的N日累和/0和MID-最低价的较大值的N日累和*100
   * 输出MA1:M1(5)/2.5+1日前的CR的M1(5)日简单移动平均
   * 输出MA2:M2(10)/2.5+1日前的CR的M2(10)日简单移动平均
   * 输出MA3:M3(20)/2.5+1日前的CR的M3(20)日简单移动平均
   * 输出MA4:M4/2.5+1日前的CR的M4日简单移动平均
   *
   */
  const currentRatio = {
    name: 'CR',
    shortName: 'CR',
    calcParams: [26, 10, 20, 40, 60],
    figures: [
      { key: 'cr', title: 'CR: ', type: 'line' },
      { key: 'ma1', title: 'MA1: ', type: 'line' },
      { key: 'ma2', title: 'MA2: ', type: 'line' },
      { key: 'ma3', title: 'MA3: ', type: 'line' },
      { key: 'ma4', title: 'MA4: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const ma1ForwardPeriod = Math.ceil(params[1] / 2.5 + 1);
      const ma2ForwardPeriod = Math.ceil(params[2] / 2.5 + 1);
      const ma3ForwardPeriod = Math.ceil(params[3] / 2.5 + 1);
      const ma4ForwardPeriod = Math.ceil(params[4] / 2.5 + 1);
      let ma1Sum = 0;
      const ma1List = [];
      let ma2Sum = 0;
      const ma2List = [];
      let ma3Sum = 0;
      const ma3List = [];
      let ma4Sum = 0;
      const ma4List = [];
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        let _c;
        let _d;
        let _e;
        const cr = {};
        const prevData = (_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData;
        const prevMid = (prevData.high + prevData.close + prevData.low + prevData.open) / 4;
        const highSubPreMid = Math.max(0, kLineData.high - prevMid);
        const preMidSubLow = Math.max(0, prevMid - kLineData.low);
        if (i >= params[0] - 1) {
          if (preMidSubLow !== 0) {
            cr.cr = (highSubPreMid / preMidSubLow) * 100;
          } else {
            cr.cr = 0;
          }
          ma1Sum += cr.cr;
          ma2Sum += cr.cr;
          ma3Sum += cr.cr;
          ma4Sum += cr.cr;
          if (i >= params[0] + params[1] - 2) {
            ma1List.push(ma1Sum / params[1]);
            if (i >= params[0] + params[1] + ma1ForwardPeriod - 3) {
              cr.ma1 = ma1List[ma1List.length - 1 - ma1ForwardPeriod];
            }
            ma1Sum -= (_b = result[i - (params[1] - 1)].cr) !== null && _b !== void 0 ? _b : 0;
          }
          if (i >= params[0] + params[2] - 2) {
            ma2List.push(ma2Sum / params[2]);
            if (i >= params[0] + params[2] + ma2ForwardPeriod - 3) {
              cr.ma2 = ma2List[ma2List.length - 1 - ma2ForwardPeriod];
            }
            ma2Sum -= (_c = result[i - (params[2] - 1)].cr) !== null && _c !== void 0 ? _c : 0;
          }
          if (i >= params[0] + params[3] - 2) {
            ma3List.push(ma3Sum / params[3]);
            if (i >= params[0] + params[3] + ma3ForwardPeriod - 3) {
              cr.ma3 = ma3List[ma3List.length - 1 - ma3ForwardPeriod];
            }
            ma3Sum -= (_d = result[i - (params[3] - 1)].cr) !== null && _d !== void 0 ? _d : 0;
          }
          if (i >= params[0] + params[4] - 2) {
            ma4List.push(ma4Sum / params[4]);
            if (i >= params[0] + params[4] + ma4ForwardPeriod - 3) {
              cr.ma4 = ma4List[ma4List.length - 1 - ma4ForwardPeriod];
            }
            ma4Sum -= (_e = result[i - (params[4] - 1)].cr) !== null && _e !== void 0 ? _e : 0;
          }
        }
        result.push(cr);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * DMA
   * 公式：DIF:MA(CLOSE,N1)-MA(CLOSE,N2);DIFMA:MA(DIF,M)
   */
  const differentOfMovingAverage = {
    name: 'DMA',
    shortName: 'DMA',
    calcParams: [10, 50, 10],
    figures: [
      { key: 'dma', title: 'DMA: ', type: 'line' },
      { key: 'ama', title: 'AMA: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const maxPeriod = Math.max(params[0], params[1]);
      let closeSum1 = 0;
      let closeSum2 = 0;
      let dmaSum = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        const dma = {};
        const close = kLineData.close;
        closeSum1 += close;
        closeSum2 += close;
        let ma1 = 0;
        let ma2 = 0;
        if (i >= params[0] - 1) {
          ma1 = closeSum1 / params[0];
          closeSum1 -= dataList[i - (params[0] - 1)].close;
        }
        if (i >= params[1] - 1) {
          ma2 = closeSum2 / params[1];
          closeSum2 -= dataList[i - (params[1] - 1)].close;
        }
        if (i >= maxPeriod - 1) {
          const dif = ma1 - ma2;
          dma.dma = dif;
          dmaSum += dif;
          if (i >= maxPeriod + params[2] - 2) {
            dma.ama = dmaSum / params[2];
            dmaSum -= (_a = result[i - (params[2] - 1)].dma) !== null && _a !== void 0 ? _a : 0;
          }
        }
        result.push(dma);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * DMI
   *
   * MTR:=EXPMEMA(MAX(MAX(HIGH-LOW,ABS(HIGH-REF(CLOSE,1))),ABS(REF(CLOSE,1)-LOW)),N)
   * HD :=HIGH-REF(HIGH,1);
   * LD :=REF(LOW,1)-LOW;
   * DMP:=EXPMEMA(IF(HD>0&&HD>LD,HD,0),N);
   * DMM:=EXPMEMA(IF(LD>0&&LD>HD,LD,0),N);
   *
   * PDI: DMP*100/MTR;
   * MDI: DMM*100/MTR;
   * ADX: EXPMEMA(ABS(MDI-PDI)/(MDI+PDI)*100,MM);
   * ADXR:EXPMEMA(ADX,MM);
   * 公式含义：
   * MTR赋值:最高价-最低价和最高价-昨收的绝对值的较大值和昨收-最低价的绝对值的较大值的N日指数平滑移动平均
   * HD赋值:最高价-昨日最高价
   * LD赋值:昨日最低价-最低价
   * DMP赋值:如果HD>0并且HD>LD,返回HD,否则返回0的N日指数平滑移动平均
   * DMM赋值:如果LD>0并且LD>HD,返回LD,否则返回0的N日指数平滑移动平均
   * 输出PDI:DMP*100/MTR
   * 输出MDI:DMM*100/MTR
   * 输出ADX:MDI-PDI的绝对值/(MDI+PDI)*100的MM日指数平滑移动平均
   * 输出ADXR:ADX的MM日指数平滑移动平均
   *
   */
  const directionalMovementIndex = {
    name: 'DMI',
    shortName: 'DMI',
    calcParams: [14, 6],
    figures: [
      { key: 'pdi', title: 'PDI: ', type: 'line' },
      { key: 'mdi', title: 'MDI: ', type: 'line' },
      { key: 'adx', title: 'ADX: ', type: 'line' },
      { key: 'adxr', title: 'ADXR: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let trSum = 0;
      let hSum = 0;
      let lSum = 0;
      let mtr = 0;
      let dmp = 0;
      let dmm = 0;
      let dxSum = 0;
      let adx = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        const dmi = {};
        const prevKLineData = (_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData;
        const preClose = prevKLineData.close;
        const high = kLineData.high;
        const low = kLineData.low;
        const hl = high - low;
        const hcy = Math.abs(high - preClose);
        const lcy = Math.abs(preClose - low);
        const hhy = high - prevKLineData.high;
        const lyl = prevKLineData.low - low;
        const tr = Math.max(Math.max(hl, hcy), lcy);
        const h = hhy > 0 && hhy > lyl ? hhy : 0;
        const l = lyl > 0 && lyl > hhy ? lyl : 0;
        trSum += tr;
        hSum += h;
        lSum += l;
        if (i >= params[0] - 1) {
          if (i > params[0] - 1) {
            mtr = mtr - mtr / params[0] + tr;
            dmp = dmp - dmp / params[0] + h;
            dmm = dmm - dmm / params[0] + l;
          } else {
            mtr = trSum;
            dmp = hSum;
            dmm = lSum;
          }
          let pdi = 0;
          let mdi = 0;
          if (mtr !== 0) {
            pdi = (dmp * 100) / mtr;
            mdi = (dmm * 100) / mtr;
          }
          dmi.pdi = pdi;
          dmi.mdi = mdi;
          let dx = 0;
          if (mdi + pdi !== 0) {
            dx = (Math.abs(mdi - pdi) / (mdi + pdi)) * 100;
          }
          dxSum += dx;
          if (i >= params[0] * 2 - 2) {
            if (i > params[0] * 2 - 2) {
              adx = (adx * (params[0] - 1) + dx) / params[0];
            } else {
              adx = dxSum / params[0];
            }
            dmi.adx = adx;
            if (i >= params[0] * 2 + params[1] - 3) {
              dmi.adxr = (((_b = result[i - (params[1] - 1)].adx) !== null && _b !== void 0 ? _b : 0) + adx) / 2;
            }
          }
        }
        result.push(dmi);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   *
   * EMV 简易波动指标
   * 公式：
   * A=（今日最高+今日最低）/2
   * B=（前日最高+前日最低）/2
   * C=今日最高-今日最低
   * EM=（A-B）*C/今日成交额
   * EMV=N日内EM的累和
   * MAEMV=EMV的M日的简单移动平均
   *
   */
  const easeOfMovementValue = {
    name: 'EMV',
    shortName: 'EMV',
    calcParams: [14, 9],
    figures: [
      { key: 'emv', title: 'EMV: ', type: 'line' },
      { key: 'maEmv', title: 'MAEMV: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let emvValueSum = 0;
      const emvValueList = [];
      return dataList.map(function (kLineData, i) {
        let _a;
        const emv = {};
        if (i > 0) {
          const prevKLineData = dataList[i - 1];
          const high = kLineData.high;
          const low = kLineData.low;
          const volume = (_a = kLineData.volume) !== null && _a !== void 0 ? _a : 0;
          const distanceMoved = (high + low) / 2 - (prevKLineData.high + prevKLineData.low) / 2;
          if (volume === 0 || high - low === 0) {
            emv.emv = 0;
          } else {
            const ratio = volume / 100000000 / (high - low);
            emv.emv = distanceMoved / ratio;
          }
          emvValueSum += emv.emv;
          emvValueList.push(emv.emv);
          if (i >= params[0]) {
            emv.maEmv = emvValueSum / params[0];
            emvValueSum -= emvValueList[i - params[0]];
          }
        }
        return emv;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * EMA 指数移动平均
   */
  const exponentialMovingAverage = {
    name: 'EMA',
    shortName: 'EMA',
    series: exports.IndicatorSeries.Price,
    calcParams: [6, 12, 20],
    precision: 2,
    shouldOhlc: true,
    figures: [
      { key: 'ema1', title: 'EMA6: ', type: 'line' },
      { key: 'ema2', title: 'EMA12: ', type: 'line' },
      { key: 'ema3', title: 'EMA20: ', type: 'line' }
    ],
    regenerateFigures(params) {
      return params.map(function (p, i) {
        return { key: 'ema'.concat(i + 1), title: 'EMA'.concat(p, ': '), type: 'line' };
      });
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      let closeSum = 0;
      const emaValues = [];
      return dataList.map(function (kLineData, i) {
        const ema = {};
        const close = kLineData.close;
        closeSum += close;
        params.forEach(function (p, index) {
          if (i >= p - 1) {
            if (i > p - 1) {
              emaValues[index] = (2 * close + (p - 1) * emaValues[index]) / (p + 1);
            } else {
              emaValues[index] = closeSum / p;
            }
            ema[figures[index].key] = emaValues[index];
          }
        });
        return ema;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * mtm
   * 公式 MTM（N日）=C－CN
   */
  const momentum = {
    name: 'MTM',
    shortName: 'MTM',
    calcParams: [12, 6],
    figures: [
      { key: 'mtm', title: 'MTM: ', type: 'line' },
      { key: 'maMtm', title: 'MAMTM: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let mtmSum = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        const mtm = {};
        if (i >= params[0]) {
          const close_1 = kLineData.close;
          const agoClose = dataList[i - params[0]].close;
          mtm.mtm = close_1 - agoClose;
          mtmSum += mtm.mtm;
          if (i >= params[0] + params[1] - 1) {
            mtm.maMtm = mtmSum / params[1];
            mtmSum -= (_a = result[i - (params[1] - 1)].mtm) !== null && _a !== void 0 ? _a : 0;
          }
        }
        result.push(mtm);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * MA 移动平均
   */
  const movingAverage = {
    name: 'MA',
    shortName: 'MA',
    series: exports.IndicatorSeries.Price,
    calcParams: [5, 10, 30, 60],
    precision: 2,
    shouldOhlc: true,
    figures: [
      { key: 'ma5', title: 'MA5: ', type: 'line' },
      { key: 'ma10', title: 'MA10: ', type: 'line' },
      { key: 'ma30', title: 'MA30: ', type: 'line' },
      { key: 'ma60', title: 'MA60: ', type: 'line' }
    ],
    regenerateFigures(params) {
      return params.map(function (p, i) {
        return { key: 'ma'.concat(i + 1), title: 'MA'.concat(p, ': '), type: 'line' };
      });
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      const closeSums = [];
      return dataList.map(function (kLineData, i) {
        const ma = {};
        const close = kLineData.close;
        params.forEach(function (p, index) {
          let _a;
          closeSums[index] = ((_a = closeSums[index]) !== null && _a !== void 0 ? _a : 0) + close;
          if (i >= p - 1) {
            ma[figures[index].key] = closeSums[index] / p;
            closeSums[index] -= dataList[i - (p - 1)].close;
          }
        });
        return ma;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * MACD：参数快线移动平均、慢线移动平均、移动平均，
   * 默认参数值12、26、9。
   * 公式：⒈首先分别计算出收盘价12日指数平滑移动平均线与26日指数平滑移动平均线，分别记为EMA(12）与EMA(26）。
   * ⒉求这两条指数平滑移动平均线的差，即：DIFF = EMA(SHORT) － EMA(LONG)。
   * ⒊再计算DIFF的M日的平均的指数平滑移动平均线，记为DEA。
   * ⒋最后用DIFF减DEA，得MACD。MACD通常绘制成围绕零轴线波动的柱形图。MACD柱状大于0涨颜色，小于0跌颜色。
   */
  const movingAverageConvergenceDivergence = {
    name: 'MACD',
    shortName: 'MACD',
    calcParams: [12, 26, 9],
    figures: [
      { key: 'dif', title: 'DIF: ', type: 'line' },
      { key: 'dea', title: 'DEA: ', type: 'line' },
      {
        key: 'macd',
        title: 'MACD: ',
        type: 'bar',
        baseValue: 0,
        styles(data, indicator, defaultStyles) {
          let _a;
          let _b;
          let _c;
          let _d;
          const prev = data.prev;
          const current = data.current;
          const prevMacd =
            (_b = (_a = prev.indicatorData) === null || _a === void 0 ? void 0 : _a.macd) !== null && _b !== void 0
              ? _b
              : Number.MIN_SAFE_INTEGER;
          const currentMacd =
            (_d = (_c = current.indicatorData) === null || _c === void 0 ? void 0 : _c.macd) !== null && _d !== void 0
              ? _d
              : Number.MIN_SAFE_INTEGER;
          let color;
          if (currentMacd > 0) {
            color = formatValue(indicator.styles, 'bars[0].upColor', defaultStyles.bars[0].upColor);
          } else if (currentMacd < 0) {
            color = formatValue(indicator.styles, 'bars[0].downColor', defaultStyles.bars[0].downColor);
          } else {
            color = formatValue(indicator.styles, 'bars[0].noChangeColor', defaultStyles.bars[0].noChangeColor);
          }
          const style = prevMacd < currentMacd ? exports.PolygonType.Stroke : exports.PolygonType.Fill;
          return { style, color, borderColor: color };
        }
      }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let closeSum = 0;
      let emaShort;
      let emaLong;
      let dif = 0;
      let difSum = 0;
      let dea = 0;
      const maxPeriod = Math.max(params[0], params[1]);
      return dataList.map(function (kLineData, i) {
        const macd = {};
        const close = kLineData.close;
        closeSum += close;
        if (i >= params[0] - 1) {
          if (i > params[0] - 1) {
            emaShort = (2 * close + (params[0] - 1) * emaShort) / (params[0] + 1);
          } else {
            emaShort = closeSum / params[0];
          }
        }
        if (i >= params[1] - 1) {
          if (i > params[1] - 1) {
            emaLong = (2 * close + (params[1] - 1) * emaLong) / (params[1] + 1);
          } else {
            emaLong = closeSum / params[1];
          }
        }
        if (i >= maxPeriod - 1) {
          dif = emaShort - emaLong;
          macd.dif = dif;
          difSum += dif;
          if (i >= maxPeriod + params[2] - 2) {
            if (i > maxPeriod + params[2] - 2) {
              dea = (dif * 2 + dea * (params[2] - 1)) / (params[2] + 1);
            } else {
              dea = difSum / params[2];
            }
            macd.macd = (dif - dea) * 2;
            macd.dea = dea;
          }
        }
        return macd;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * OBV
   * OBV = REF(OBV) + sign * V
   */
  const onBalanceVolume = {
    name: 'OBV',
    shortName: 'OBV',
    calcParams: [30],
    figures: [
      { key: 'obv', title: 'OBV: ', type: 'line' },
      { key: 'maObv', title: 'MAOBV: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let obvSum = 0;
      let oldObv = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        let _c;
        let _d;
        const prevKLineData = (_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData;
        if (kLineData.close < prevKLineData.close) {
          oldObv -= (_b = kLineData.volume) !== null && _b !== void 0 ? _b : 0;
        } else if (kLineData.close > prevKLineData.close) {
          oldObv += (_c = kLineData.volume) !== null && _c !== void 0 ? _c : 0;
        }
        const obv = { obv: oldObv };
        obvSum += oldObv;
        if (i >= params[0] - 1) {
          obv.maObv = obvSum / params[0];
          obvSum -= (_d = result[i - (params[0] - 1)].obv) !== null && _d !== void 0 ? _d : 0;
        }
        result.push(obv);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * 价量趋势指标
   * 公式:
   * X = (CLOSE - REF(CLOSE, 1)) / REF(CLOSE, 1) * VOLUME
   * PVT = SUM(X)
   *
   */
  const priceAndVolumeTrend = {
    name: 'PVT',
    shortName: 'PVT',
    figures: [{ key: 'pvt', title: 'PVT: ', type: 'line' }],
    calc(dataList) {
      let sum = 0;
      return dataList.map(function (kLineData, i) {
        let _a;
        let _b;
        const pvt = {};
        const close = kLineData.close;
        const volume = (_a = kLineData.volume) !== null && _a !== void 0 ? _a : 1;
        const prevClose = ((_b = dataList[i - 1]) !== null && _b !== void 0 ? _b : kLineData).close;
        let x = 0;
        const total = prevClose * volume;
        if (total !== 0) {
          x = (close - prevClose) / total;
        }
        sum += x;
        pvt.pvt = sum;
        return pvt;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * PSY
   * 公式：PSY=N日内的上涨天数/N×100%。
   */
  const psychologicalLine = {
    name: 'PSY',
    shortName: 'PSY',
    calcParams: [12, 6],
    figures: [
      { key: 'psy', title: 'PSY: ', type: 'line' },
      { key: 'maPsy', title: 'MAPSY: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let upCount = 0;
      let psySum = 0;
      const upList = [];
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        const psy = {};
        const prevClose = ((_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData).close;
        const upFlag = kLineData.close - prevClose > 0 ? 1 : 0;
        upList.push(upFlag);
        upCount += upFlag;
        if (i >= params[0] - 1) {
          psy.psy = (upCount / params[0]) * 100;
          psySum += psy.psy;
          if (i >= params[0] + params[1] - 2) {
            psy.maPsy = psySum / params[1];
            psySum -= (_b = result[i - (params[1] - 1)].psy) !== null && _b !== void 0 ? _b : 0;
          }
          upCount -= upList[i - (params[0] - 1)];
        }
        result.push(psy);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * 变动率指标
   * 公式：ROC = (CLOSE - REF(CLOSE, N)) / REF(CLOSE, N)
   */
  const rateOfChange = {
    name: 'ROC',
    shortName: 'ROC',
    calcParams: [12, 6],
    figures: [
      { key: 'roc', title: 'ROC: ', type: 'line' },
      { key: 'maRoc', title: 'MAROC: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const result = [];
      let rocSum = 0;
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        const roc = {};
        if (i >= params[0] - 1) {
          const close_1 = kLineData.close;
          const agoClose = (
            (_a = dataList[i - params[0]]) !== null && _a !== void 0 ? _a : dataList[i - (params[0] - 1)]
          ).close;
          if (agoClose !== 0) {
            roc.roc = ((close_1 - agoClose) / agoClose) * 100;
          } else {
            roc.roc = 0;
          }
          rocSum += roc.roc;
          if (i >= params[0] - 1 + params[1] - 1) {
            roc.maRoc = rocSum / params[1];
            rocSum -= (_b = result[i - (params[1] - 1)].roc) !== null && _b !== void 0 ? _b : 0;
          }
        }
        result.push(roc);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * RSI
   * RSI = SUM(MAX(CLOSE - REF(CLOSE,1),0),N) / SUM(ABS(CLOSE - REF(CLOSE,1)),N) × 100
   */
  const relativeStrengthIndex = {
    name: 'RSI',
    shortName: 'RSI',
    calcParams: [6, 12, 24],
    figures: [
      { key: 'rsi1', title: 'RSI1: ', type: 'line' },
      { key: 'rsi2', title: 'RSI2: ', type: 'line' },
      { key: 'rsi3', title: 'RSI3: ', type: 'line' }
    ],
    regenerateFigures(params) {
      return params.map(function (_, index) {
        const num = index + 1;
        return { key: 'rsi'.concat(num), title: 'RSI'.concat(num, ': '), type: 'line' };
      });
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      const sumCloseAs = [];
      const sumCloseBs = [];
      return dataList.map(function (kLineData, i) {
        let _a;
        const rsi = {};
        const prevClose = ((_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData).close;
        const tmp = kLineData.close - prevClose;
        params.forEach(function (p, index) {
          let _a;
          let _b;
          let _c;
          if (tmp > 0) {
            sumCloseAs[index] = ((_a = sumCloseAs[index]) !== null && _a !== void 0 ? _a : 0) + tmp;
          } else {
            sumCloseBs[index] = ((_b = sumCloseBs[index]) !== null && _b !== void 0 ? _b : 0) + Math.abs(tmp);
          }
          if (i >= p - 1) {
            if (sumCloseBs[index] !== 0) {
              rsi[figures[index].key] = 100 - 100.0 / (1 + sumCloseAs[index] / sumCloseBs[index]);
            } else {
              rsi[figures[index].key] = 0;
            }
            const agoData = dataList[i - (p - 1)];
            const agoPreData = (_c = dataList[i - p]) !== null && _c !== void 0 ? _c : agoData;
            const agoTmp = agoData.close - agoPreData.close;
            if (agoTmp > 0) {
              sumCloseAs[index] -= agoTmp;
            } else {
              sumCloseBs[index] -= Math.abs(agoTmp);
            }
          }
        });
        return rsi;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * sma
   */
  const simpleMovingAverage = {
    name: 'SMA',
    shortName: 'SMA',
    series: exports.IndicatorSeries.Price,
    calcParams: [12, 2],
    precision: 2,
    figures: [{ key: 'sma', title: 'SMA: ', type: 'line' }],
    shouldOhlc: true,
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let closeSum = 0;
      let smaValue = 0;
      return dataList.map(function (kLineData, i) {
        const sma = {};
        const close = kLineData.close;
        closeSum += close;
        if (i >= params[0] - 1) {
          if (i > params[0] - 1) {
            smaValue = (close * params[1] + smaValue * (params[0] - params[1] + 1)) / (params[0] + 1);
          } else {
            smaValue = closeSum / params[0];
          }
          sma.sma = smaValue;
        }
        return sma;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * KDJ
   *
   * 当日K值=2/3×前一日K值+1/3×当日RSV
   * 当日D值=2/3×前一日D值+1/3×当日K值
   * 若无前一日K 值与D值，则可分别用50来代替。
   * J值=3*当日K值-2*当日D值
   */
  const stoch = {
    name: 'KDJ',
    shortName: 'KDJ',
    calcParams: [9, 3, 3],
    figures: [
      { key: 'k', title: 'K: ', type: 'line' },
      { key: 'd', title: 'D: ', type: 'line' },
      { key: 'j', title: 'J: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        let _c;
        let _d;
        const kdj = {};
        const close = kLineData.close;
        if (i >= params[0] - 1) {
          const lhn = getMaxMin(dataList.slice(i - (params[0] - 1), i + 1), 'high', 'low');
          const hn = lhn[0];
          const ln = lhn[1];
          const hnSubLn = hn - ln;
          const rsv = ((close - ln) / (hnSubLn === 0 ? 1 : hnSubLn)) * 100;
          kdj.k =
            ((params[1] - 1) *
              ((_b = (_a = result[i - 1]) === null || _a === void 0 ? void 0 : _a.k) !== null && _b !== void 0
                ? _b
                : 50) +
              rsv) /
            params[1];
          kdj.d =
            ((params[2] - 1) *
              ((_d = (_c = result[i - 1]) === null || _c === void 0 ? void 0 : _c.d) !== null && _d !== void 0
                ? _d
                : 50) +
              kdj.k) /
            params[2];
          kdj.j = 3.0 * kdj.k - 2.0 * kdj.d;
        }
        result.push(kdj);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const stopAndReverse = {
    name: 'SAR',
    shortName: 'SAR',
    series: exports.IndicatorSeries.Price,
    calcParams: [2, 2, 20],
    precision: 2,
    shouldOhlc: true,
    figures: [
      {
        key: 'sar',
        title: 'SAR: ',
        type: 'circle',
        styles(data, indicator, defaultStyles) {
          let _a;
          let _b;
          const current = data.current;
          const sar =
            (_b = (_a = current.indicatorData) === null || _a === void 0 ? void 0 : _a.sar) !== null && _b !== void 0
              ? _b
              : Number.MIN_SAFE_INTEGER;
          const kLineData = current.kLineData;
          const halfHL =
            ((kLineData === null || kLineData === void 0 ? void 0 : kLineData.high) +
              (kLineData === null || kLineData === void 0 ? void 0 : kLineData.low)) /
            2;
          const color =
            sar < halfHL
              ? formatValue(indicator.styles, 'circles[0].upColor', defaultStyles.circles[0].upColor)
              : formatValue(indicator.styles, 'circles[0].downColor', defaultStyles.circles[0].downColor);
          return { color };
        }
      }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const startAf = params[0] / 100;
      const step = params[1] / 100;
      const maxAf = params[2] / 100;
      // 加速因子
      let af = startAf;
      // 极值
      let ep = -100;
      // 判断是上涨还是下跌  false：下跌
      let isIncreasing = false;
      let sar = 0;
      return dataList.map(function (kLineData, i) {
        // 上一个周期的sar
        const preSar = sar;
        const high = kLineData.high;
        const low = kLineData.low;
        if (isIncreasing) {
          // 上涨
          if (ep === -100 || ep < high) {
            // 重新初始化值
            ep = high;
            af = Math.min(af + step, maxAf);
          }
          sar = preSar + af * (ep - preSar);
          const lowMin = Math.min(dataList[Math.max(1, i) - 1].low, low);
          if (sar > kLineData.low) {
            sar = ep;
            // 重新初始化值
            af = startAf;
            ep = -100;
            isIncreasing = !isIncreasing;
          } else if (sar > lowMin) {
            sar = lowMin;
          }
        } else {
          if (ep === -100 || ep > low) {
            // 重新初始化值
            ep = low;
            af = Math.min(af + step, maxAf);
          }
          sar = preSar + af * (ep - preSar);
          const highMax = Math.max(dataList[Math.max(1, i) - 1].high, high);
          if (sar < kLineData.high) {
            sar = ep;
            // 重新初始化值
            af = 0;
            ep = -100;
            isIncreasing = !isIncreasing;
          } else if (sar < highMax) {
            sar = highMax;
          }
        }
        return { sar };
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http:*www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * trix
   *
   * TR=收盘价的N日指数移动平均的N日指数移动平均的N日指数移动平均；
   * TRIX=(TR-昨日TR)/昨日TR*100；
   * MATRIX=TRIX的M日简单移动平均；
   * 默认参数N设为12，默认参数M设为9；
   * 默认参数12、9
   * 公式：MTR:=EMA(EMA(EMA(CLOSE,N),N),N)
   * TRIX:(MTR-REF(MTR,1))/REF(MTR,1)*100;
   * TRMA:MA(TRIX,M)
   *
   */
  const tripleExponentiallySmoothedAverage = {
    name: 'TRIX',
    shortName: 'TRIX',
    calcParams: [12, 9],
    figures: [
      { key: 'trix', title: 'TRIX: ', type: 'line' },
      { key: 'maTrix', title: 'MATRIX: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let closeSum = 0;
      let ema1;
      let ema2;
      let oldTr;
      let ema1Sum = 0;
      let ema2Sum = 0;
      let trixSum = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        const trix = {};
        const close = kLineData.close;
        closeSum += close;
        if (i >= params[0] - 1) {
          if (i > params[0] - 1) {
            ema1 = (2 * close + (params[0] - 1) * ema1) / (params[0] + 1);
          } else {
            ema1 = closeSum / params[0];
          }
          ema1Sum += ema1;
          if (i >= params[0] * 2 - 2) {
            if (i > params[0] * 2 - 2) {
              ema2 = (2 * ema1 + (params[0] - 1) * ema2) / (params[0] + 1);
            } else {
              ema2 = ema1Sum / params[0];
            }
            ema2Sum += ema2;
            if (i >= params[0] * 3 - 3) {
              let tr = void 0;
              let trixValue = 0;
              if (i > params[0] * 3 - 3) {
                tr = (2 * ema2 + (params[0] - 1) * oldTr) / (params[0] + 1);
                trixValue = ((tr - oldTr) / oldTr) * 100;
              } else {
                tr = ema2Sum / params[0];
              }
              oldTr = tr;
              trix.trix = trixValue;
              trixSum += trixValue;
              if (i >= params[0] * 3 + params[1] - 4) {
                trix.maTrix = trixSum / params[1];
                trixSum -= (_a = result[i - (params[1] - 1)].trix) !== null && _a !== void 0 ? _a : 0;
              }
            }
          }
        }
        result.push(trix);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function getVolumeFigure() {
    return {
      key: 'volume',
      title: 'VOLUME: ',
      type: 'bar',
      baseValue: 0,
      styles(data, indicator, defaultStyles) {
        const kLineData = data.current.kLineData;
        let color = formatValue(indicator.styles, 'bars[0].noChangeColor', defaultStyles.bars[0].noChangeColor);
        if (isValid(kLineData)) {
          if (kLineData.close > kLineData.open) {
            color = formatValue(indicator.styles, 'bars[0].upColor', defaultStyles.bars[0].upColor);
          } else if (kLineData.close < kLineData.open) {
            color = formatValue(indicator.styles, 'bars[0].downColor', defaultStyles.bars[0].downColor);
          }
        }
        return { color };
      }
    };
  }
  const volume = {
    name: 'VOL',
    shortName: 'VOL',
    series: exports.IndicatorSeries.Volume,
    calcParams: [5, 10, 20],
    shouldFormatBigNumber: true,
    precision: 0,
    minValue: 0,
    figures: [
      { key: 'ma1', title: 'MA5: ', type: 'line' },
      { key: 'ma2', title: 'MA10: ', type: 'line' },
      { key: 'ma3', title: 'MA20: ', type: 'line' },
      getVolumeFigure()
    ],
    regenerateFigures(params) {
      const figures = params.map(function (p, i) {
        return { key: 'ma'.concat(i + 1), title: 'MA'.concat(p, ': '), type: 'line' };
      });
      figures.push(getVolumeFigure());
      return figures;
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      const volSums = [];
      return dataList.map(function (kLineData, i) {
        let _a;
        const volume = (_a = kLineData.volume) !== null && _a !== void 0 ? _a : 0;
        const vol = { volume };
        params.forEach(function (p, index) {
          let _a;
          let _b;
          volSums[index] = ((_a = volSums[index]) !== null && _a !== void 0 ? _a : 0) + volume;
          if (i >= p - 1) {
            vol[figures[index].key] = volSums[index] / p;
            volSums[index] -= (_b = dataList[i - (p - 1)].volume) !== null && _b !== void 0 ? _b : 0;
          }
        });
        return vol;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * VR
   * VR=（UVS+1/2PVS）/（DVS+1/2PVS）
   * 24天以来凡是股价上涨那一天的成交量都称为AV，将24天内的AV总和相加后称为UVS
   * 24天以来凡是股价下跌那一天的成交量都称为BV，将24天内的BV总和相加后称为DVS
   * 24天以来凡是股价不涨不跌，则那一天的成交量都称为CV，将24天内的CV总和相加后称为PVS
   *
   */
  const volumeRatio = {
    name: 'VR',
    shortName: 'VR',
    calcParams: [26, 6],
    figures: [
      { key: 'vr', title: 'VR: ', type: 'line' },
      { key: 'maVr', title: 'MAVR: ', type: 'line' }
    ],
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      let uvs = 0;
      let dvs = 0;
      let pvs = 0;
      let vrSum = 0;
      const result = [];
      dataList.forEach(function (kLineData, i) {
        let _a;
        let _b;
        let _c;
        let _d;
        let _e;
        const vr = {};
        const close = kLineData.close;
        const preClose = ((_a = dataList[i - 1]) !== null && _a !== void 0 ? _a : kLineData).close;
        const volume = (_b = kLineData.volume) !== null && _b !== void 0 ? _b : 0;
        if (close > preClose) {
          uvs += volume;
        } else if (close < preClose) {
          dvs += volume;
        } else {
          pvs += volume;
        }
        if (i >= params[0] - 1) {
          const halfPvs = pvs / 2;
          if (dvs + halfPvs === 0) {
            vr.vr = 0;
          } else {
            vr.vr = ((uvs + halfPvs) / (dvs + halfPvs)) * 100;
          }
          vrSum += vr.vr;
          if (i >= params[0] + params[1] - 2) {
            vr.maVr = vrSum / params[1];
            vrSum -= (_c = result[i - (params[1] - 1)].vr) !== null && _c !== void 0 ? _c : 0;
          }
          const agoData = dataList[i - (params[0] - 1)];
          const agoPreData = (_d = dataList[i - params[0]]) !== null && _d !== void 0 ? _d : agoData;
          const agoClose = agoData.close;
          const agoVolume = (_e = agoData.volume) !== null && _e !== void 0 ? _e : 0;
          if (agoClose > agoPreData.close) {
            uvs -= agoVolume;
          } else if (agoClose < agoPreData.close) {
            dvs -= agoVolume;
          } else {
            pvs -= agoVolume;
          }
        }
        result.push(vr);
      });
      return result;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * WR
   * 公式 WR(N) = 100 * [ C - HIGH(N) ] / [ HIGH(N)-LOW(N) ]
   */
  const williamsR = {
    name: 'WR',
    shortName: 'WR',
    calcParams: [6, 10, 14],
    figures: [
      { key: 'wr1', title: 'WR1: ', type: 'line' },
      { key: 'wr2', title: 'WR2: ', type: 'line' },
      { key: 'wr3', title: 'WR3: ', type: 'line' }
    ],
    regenerateFigures(params) {
      return params.map(function (_, i) {
        return { key: 'wr'.concat(i + 1), title: 'WR'.concat(i + 1, ': '), type: 'line' };
      });
    },
    calc(dataList, indicator) {
      const params = indicator.calcParams;
      const figures = indicator.figures;
      return dataList.map(function (kLineData, i) {
        const wr = {};
        const close = kLineData.close;
        params.forEach(function (param, index) {
          const p = param - 1;
          if (i >= p) {
            const hln = getMaxMin(dataList.slice(i - p, i + 1), 'high', 'low');
            const hn = hln[0];
            const ln = hln[1];
            const hnSubLn = hn - ln;
            wr[figures[index].key] = hnSubLn === 0 ? 0 : ((close - hn) / hnSubLn) * 100;
          }
        });
        return wr;
      });
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const indicators = {};
  const extensions$2 = [
    averagePrice,
    awesomeOscillator,
    bias,
    bollingerBands,
    brar,
    bullAndBearIndex,
    commodityChannelIndex,
    currentRatio,
    differentOfMovingAverage,
    directionalMovementIndex,
    easeOfMovementValue,
    exponentialMovingAverage,
    momentum,
    movingAverage,
    movingAverageConvergenceDivergence,
    onBalanceVolume,
    priceAndVolumeTrend,
    psychologicalLine,
    rateOfChange,
    relativeStrengthIndex,
    simpleMovingAverage,
    stoch,
    stopAndReverse,
    tripleExponentiallySmoothedAverage,
    volume,
    volumeRatio,
    williamsR
  ];
  extensions$2.forEach(function (indicator) {
    indicators[indicator.name] = IndicatorImp.extend(indicator);
  });
  function registerIndicator(indicator) {
    indicators[indicator.name] = IndicatorImp.extend(indicator);
  }
  function getIndicatorClass(name) {
    let _a;
    return (_a = indicators[name]) !== null && _a !== void 0 ? _a : null;
  }
  function getSupportedIndicators() {
    return Object.keys(indicators);
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorStore = /** @class */ (function () {
    function IndicatorStore(chartStore) {
      this._instances = new Map();
      this._chartStore = chartStore;
    }
    IndicatorStore.prototype._overrideInstance = function (instance, indicator) {
      const shortName = indicator.shortName;
      const series = indicator.series;
      const calcParams = indicator.calcParams;
      const precision = indicator.precision;
      const figures = indicator.figures;
      const minValue = indicator.minValue;
      const maxValue = indicator.maxValue;
      const shouldOhlc = indicator.shouldOhlc;
      const shouldFormatBigNumber = indicator.shouldFormatBigNumber;
      const visible = indicator.visible;
      const zLevel = indicator.zLevel;
      const styles = indicator.styles;
      const extendData = indicator.extendData;
      const regenerateFigures = indicator.regenerateFigures;
      const createTooltipDataSource = indicator.createTooltipDataSource;
      const draw = indicator.draw;
      const calc = indicator.calc;
      let updateFlag = false;
      if (isString(shortName) && instance.setShortName(shortName)) {
        updateFlag = true;
      }
      if (isValid(series) && instance.setSeries(series)) {
        updateFlag = true;
      }
      let calcFlag = false;
      if (isArray(calcParams) && instance.setCalcParams(calcParams)) {
        updateFlag = true;
        calcFlag = true;
      }
      if (isArray(figures) && instance.setFigures(figures)) {
        updateFlag = true;
        calcFlag = true;
      }
      if (minValue !== undefined && instance.setMinValue(minValue)) {
        updateFlag = true;
      }
      if (maxValue !== undefined && instance.setMinValue(maxValue)) {
        updateFlag = true;
      }
      if (isNumber(precision) && instance.setPrecision(precision)) {
        updateFlag = true;
      }
      if (isBoolean(shouldOhlc) && instance.setShouldOhlc(shouldOhlc)) {
        updateFlag = true;
      }
      if (isBoolean(shouldFormatBigNumber) && instance.setShouldFormatBigNumber(shouldFormatBigNumber)) {
        updateFlag = true;
      }
      if (isBoolean(visible) && instance.setVisible(visible)) {
        updateFlag = true;
      }
      let sortFlag = false;
      if (isNumber(zLevel) && instance.setZLevel(zLevel)) {
        updateFlag = true;
        sortFlag = true;
      }
      if (isValid(styles) && instance.setStyles(styles)) {
        updateFlag = true;
      }
      if (extendData !== undefined && instance.setExtendData(extendData)) {
        updateFlag = true;
        calcFlag = true;
      }
      if (regenerateFigures !== undefined && instance.setRegenerateFigures(regenerateFigures)) {
        updateFlag = true;
      }
      if (createTooltipDataSource !== undefined && instance.setCreateTooltipDataSource(createTooltipDataSource)) {
        updateFlag = true;
      }
      if (draw !== undefined && instance.setDraw(draw)) {
        updateFlag = true;
      }
      if (isFunction(calc)) {
        instance.calc = calc;
        calcFlag = true;
      }
      return [updateFlag, calcFlag, sortFlag];
    };
    IndicatorStore.prototype._sort = function (paneId) {
      let _a;
      if (isString(paneId)) {
        (_a = this._instances.get(paneId)) === null || _a === void 0
          ? void 0
          : _a.sort(function (i1, i2) {
              return i1.zLevel - i2.zLevel;
            });
      } else {
        this._instances.forEach(function (paneInstances) {
          paneInstances.sort(function (i1, i2) {
            return i1.zLevel - i2.zLevel;
          });
        });
      }
    };
    IndicatorStore.prototype.addInstance = function (indicator, paneId, isStack) {
      return __awaiter(this, void 0, void 0, function () {
        let IndicatorClazz;
        let instance;
        let instance_1;
        let name;
        let paneInstances;
        return __generator(this, function (_a) {
          switch (_a.label) {
            case 0:
              name = indicator.name;
              paneInstances = this._instances.get(paneId);
              if (!isValid(paneInstances)) return [3 /* break */, 2];
              instance_1 = paneInstances.find(function (ins) {
                return ins.name === name;
              });
              if (!isValid(instance_1)) return [3 /* break */, 2];
              return [4 /* yield */, Promise.reject(new Error('Duplicate indicators.'))];
            case 1:
              return [2 /* return */, _a.sent()];
            case 2:
              if (!isValid(paneInstances)) {
                paneInstances = [];
              }
              IndicatorClazz = getIndicatorClass(name);
              instance = new IndicatorClazz();
              this.synchronizeSeriesPrecision(instance);
              this._overrideInstance(instance, indicator);
              if (!isStack) {
                paneInstances = [];
              }
              paneInstances.push(instance);
              this._instances.set(paneId, paneInstances);
              this._sort(paneId);
              return [4 /* yield */, instance.calcIndicator(this._chartStore.getDataList())];
            case 3:
              return [2 /* return */, _a.sent()];
          }
        });
      });
    };
    IndicatorStore.prototype.getInstances = function (paneId) {
      let _a;
      return (_a = this._instances.get(paneId)) !== null && _a !== void 0 ? _a : [];
    };
    IndicatorStore.prototype.removeInstance = function (paneId, name) {
      let _a;
      let removed = false;
      const paneInstances = this._instances.get(paneId);
      if (isValid(paneInstances)) {
        if (isString(name)) {
          const index = paneInstances.findIndex(function (ins) {
            return ins.name === name;
          });
          if (index > -1) {
            paneInstances.splice(index, 1);
            removed = true;
          }
        } else {
          this._instances.set(paneId, []);
          removed = true;
        }
        if (((_a = this._instances.get(paneId)) === null || _a === void 0 ? void 0 : _a.length) === 0) {
          this._instances.delete(paneId);
        }
      }
      return removed;
    };
    IndicatorStore.prototype.hasInstances = function (paneId) {
      return this._instances.has(paneId);
    };
    IndicatorStore.prototype.calcInstance = function (name, paneId) {
      return __awaiter(this, void 0, void 0, function () {
        let instance;
        let paneInstances;
        let result;
        let tasks;
        const _this = this;
        return __generator(this, function (_a) {
          switch (_a.label) {
            case 0:
              tasks = [];
              if (isString(name)) {
                if (isString(paneId)) {
                  paneInstances = this._instances.get(paneId);
                  if (isValid(paneInstances)) {
                    instance = paneInstances.find(function (ins) {
                      return ins.name === name;
                    });
                    if (isValid(instance)) {
                      tasks.push(instance.calcIndicator(this._chartStore.getDataList()));
                    }
                  }
                } else {
                  this._instances.forEach(function (paneInstances) {
                    const instance = paneInstances.find(function (ins) {
                      return ins.name === name;
                    });
                    if (isValid(instance)) {
                      tasks.push(instance.calcIndicator(_this._chartStore.getDataList()));
                    }
                  });
                }
              } else {
                this._instances.forEach(function (paneInstances) {
                  paneInstances.forEach(function (instance) {
                    tasks.push(instance.calcIndicator(_this._chartStore.getDataList()));
                  });
                });
              }
              return [4 /* yield */, Promise.all(tasks)];
            case 1:
              result = _a.sent();
              return [2 /* return */, result.includes(true)];
          }
        });
      });
    };
    IndicatorStore.prototype.getInstanceByPaneId = function (paneId, name) {
      let _a;
      let _b;
      const createMapping = function (instances) {
        const mapping = new Map();
        instances.forEach(function (ins) {
          mapping.set(ins.name, ins);
        });
        return mapping;
      };
      if (isString(paneId)) {
        const paneInstances = (_a = this._instances.get(paneId)) !== null && _a !== void 0 ? _a : [];
        if (isString(name)) {
          return (_b =
            paneInstances === null || paneInstances === void 0
              ? void 0
              : paneInstances.find(function (ins) {
                  return ins.name === name;
                })) !== null && _b !== void 0
            ? _b
            : null;
        }
        return createMapping(paneInstances);
      }
      const mapping = new Map();
      this._instances.forEach(function (instances, paneId) {
        mapping.set(paneId, createMapping(instances));
      });
      return mapping;
    };
    IndicatorStore.prototype.synchronizeSeriesPrecision = function (indicator) {
      const _a = this._chartStore.getPrecision();
      const pricePrecision = _a.price;
      const volumePrecision = _a.volume;
      const synchronize = function (instance) {
        switch (instance.series) {
          case exports.IndicatorSeries.Price: {
            instance.setPrecision(pricePrecision, true);
            break;
          }
          case exports.IndicatorSeries.Volume: {
            instance.setPrecision(volumePrecision, true);
            break;
          }
        }
      };
      if (isValid(indicator)) {
        synchronize(indicator);
      } else {
        this._instances.forEach(function (paneInstances) {
          paneInstances.forEach(function (instance) {
            synchronize(instance);
          });
        });
      }
    };
    IndicatorStore.prototype.override = function (indicator, paneId) {
      return __awaiter(this, void 0, void 0, function () {
        let instances;
        let name;
        let onlyUpdateFlag;
        let paneInstances;
        let result;
        let sortFlag;
        let tasks;
        const _this = this;
        return __generator(this, function (_a) {
          switch (_a.label) {
            case 0:
              name = indicator.name;
              instances = new Map();
              if (paneId !== null) {
                paneInstances = this._instances.get(paneId);
                if (isValid(paneInstances)) {
                  instances.set(paneId, paneInstances);
                }
              } else {
                instances = this._instances;
              }
              onlyUpdateFlag = false;
              tasks = [];
              sortFlag = false;
              instances.forEach(function (paneInstances) {
                const instance = paneInstances.find(function (ins) {
                  return ins.name === name;
                });
                if (isValid(instance)) {
                  const overrideResult = _this._overrideInstance(instance, indicator);
                  if (overrideResult[2]) {
                    sortFlag = true;
                  }
                  if (overrideResult[1]) {
                    tasks.push(instance.calcIndicator(_this._chartStore.getDataList()));
                  } else if (overrideResult[0]) {
                    onlyUpdateFlag = true;
                  }
                }
              });
              if (sortFlag) {
                this._sort();
              }
              return [4 /* yield */, Promise.all(tasks)];
            case 1:
              result = _a.sent();
              return [2 /* return */, [onlyUpdateFlag, result.includes(true)]];
          }
        });
      });
    };
    return IndicatorStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const TooltipStore = /** @class */ (function () {
    function TooltipStore(chartStore) {
      this._crosshair = {};
      this._activeIcon = null;
      this._chartStore = chartStore;
    }
    /**
     * 设置十字光标点信息
     * @param crosshair
     * @param notInvalidate
     */
    TooltipStore.prototype.setCrosshair = function (crosshair, notInvalidate) {
      const dataList = this._chartStore.getDataList();
      const cr = crosshair !== null && crosshair !== void 0 ? crosshair : {};
      let realDataIndex;
      let dataIndex;
      if (isNumber(cr.x)) {
        realDataIndex = this._chartStore.getTimeScaleStore().coordinateToDataIndex(cr.x);
        if (realDataIndex < 0) {
          dataIndex = 0;
        } else if (realDataIndex > dataList.length - 1) {
          dataIndex = dataList.length - 1;
        } else {
          dataIndex = realDataIndex;
        }
      } else {
        realDataIndex = dataList.length - 1;
        dataIndex = realDataIndex;
      }
      const kLineData = dataList[dataIndex];
      const realX = this._chartStore.getTimeScaleStore().dataIndexToCoordinate(realDataIndex);
      const prevCrosshair = { x: this._crosshair.x, y: this._crosshair.y, paneId: this._crosshair.paneId };
      this._crosshair = { ...cr, realX, kLineData, realDataIndex, dataIndex };
      if (prevCrosshair.x !== cr.x || prevCrosshair.y !== cr.y || prevCrosshair.paneId !== cr.paneId) {
        if (kLineData !== null) {
          this._chartStore.getChart().crosshairChange(this._crosshair);
        }
        if (!(notInvalidate !== null && notInvalidate !== void 0 ? notInvalidate : false)) {
          this._chartStore.getChart().updatePane(1 /* UpdateLevel.Overlay */);
        }
      }
    };
    /**
     * 重新计算十字光标
     * @param notInvalidate
     */
    TooltipStore.prototype.recalculateCrosshair = function (notInvalidate) {
      this.setCrosshair(this._crosshair, notInvalidate);
    };
    /**
     * 获取crosshair信息
     * @returns
     */
    TooltipStore.prototype.getCrosshair = function () {
      return this._crosshair;
    };
    TooltipStore.prototype.setActiveIcon = function (icon) {
      this._activeIcon = icon !== null && icon !== void 0 ? icon : null;
    };
    TooltipStore.prototype.getActiveIcon = function () {
      return this._activeIcon;
    };
    TooltipStore.prototype.clear = function () {
      this.setCrosshair({}, true);
      this.setActiveIcon();
    };
    return TooltipStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const fibonacciLine = {
    name: 'fibonacciLine',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      let _b;
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      const overlay = _a.overlay;
      const precision = _a.precision;
      const thousandsSeparator = _a.thousandsSeparator;
      const decimalFoldThreshold = _a.decimalFoldThreshold;
      const yAxis = _a.yAxis;
      const points = overlay.points;
      if (coordinates.length > 0) {
        const currentPrecision_1 = (
          (_b = yAxis === null || yAxis === void 0 ? void 0 : yAxis.isInCandle()) !== null && _b !== void 0 ? _b : true
        )
          ? precision.price
          : precision.excludePriceVolumeMax;
        const lines_1 = [];
        const texts_1 = [];
        const startX_1 = 0;
        const endX_1 = bounding.width;
        if (coordinates.length > 1 && isNumber(points[0].value) && isNumber(points[1].value)) {
          const percents = [1, 0.786, 0.618, 0.5, 0.382, 0.236, 0];
          const yDif_1 = coordinates[0].y - coordinates[1].y;
          const valueDif_1 = points[0].value - points[1].value;
          percents.forEach(function (percent) {
            let _a;
            const y = coordinates[1].y + yDif_1 * percent;
            const value = formatFoldDecimal(
              formatThousands(
                (((_a = points[1].value) !== null && _a !== void 0 ? _a : 0) + valueDif_1 * percent).toFixed(
                  currentPrecision_1
                ),
                thousandsSeparator
              ),
              decimalFoldThreshold
            );
            lines_1.push({
              coordinates: [
                { x: startX_1, y },
                { x: endX_1, y }
              ]
            });
            texts_1.push({
              x: startX_1,
              y,
              text: ''.concat(value, ' (').concat((percent * 100).toFixed(1), '%)'),
              baseline: 'bottom'
            });
          });
        }
        return [
          {
            type: 'line',
            attrs: lines_1
          },
          {
            type: 'text',
            isCheckEvent: false,
            attrs: texts_1
          }
        ];
      }
      return [];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const horizontalRayLine = {
    name: 'horizontalRayLine',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      const coordinate = { x: 0, y: coordinates[0].y };
      if (isValid(coordinates[1]) && coordinates[0].x < coordinates[1].x) {
        coordinate.x = bounding.width;
      }
      return [
        {
          type: 'line',
          attrs: { coordinates: [coordinates[0], coordinate] }
        }
      ];
    },
    performEventPressedMove(_a) {
      const points = _a.points;
      const performPoint = _a.performPoint;
      points[0].value = performPoint.value;
      points[1].value = performPoint.value;
    },
    performEventMoveForDrawing(_a) {
      const currentStep = _a.currentStep;
      const points = _a.points;
      const performPoint = _a.performPoint;
      if (currentStep === 2) {
        points[0].value = performPoint.value;
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const horizontalSegment = {
    name: 'horizontalSegment',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const lines = [];
      if (coordinates.length === 2) {
        lines.push({ coordinates });
      }
      return [
        {
          type: 'line',
          attrs: lines
        }
      ];
    },
    performEventPressedMove(_a) {
      const points = _a.points;
      const performPoint = _a.performPoint;
      points[0].value = performPoint.value;
      points[1].value = performPoint.value;
    },
    performEventMoveForDrawing(_a) {
      const currentStep = _a.currentStep;
      const points = _a.points;
      const performPoint = _a.performPoint;
      if (currentStep === 2) {
        points[0].value = performPoint.value;
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const horizontalStraightLine = {
    name: 'horizontalStraightLine',
    totalStep: 2,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      return [
        {
          type: 'line',
          attrs: {
            coordinates: [
              {
                x: 0,
                y: coordinates[0].y
              },
              {
                x: bounding.width,
                y: coordinates[0].y
              }
            ]
          }
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const Eventful = /** @class */ (function () {
    function Eventful() {
      this._children = [];
      this._callbacks = new Map();
    }
    Eventful.prototype.registerEvent = function (name, callback) {
      this._callbacks.set(name, callback);
      return this;
    };
    Eventful.prototype.onEvent = function (name, event, other) {
      const callback = this._callbacks.get(name);
      if (isValid(callback) && this.checkEventOn(event)) {
        return callback(event, other);
      }
      return false;
    };
    Eventful.prototype.checkEventOn = function (event) {
      let _a;
      let e_1;
      try {
        for (var _b = __values(this._children), _c = _b.next(); !_c.done; _c = _b.next()) {
          const eventful = _c.value;
          if (eventful.checkEventOn(event)) {
            return true;
          }
        }
      } catch (e_1_1) {
        e_1 = { error: e_1_1 };
      } finally {
        try {
          if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
        } finally {
          if (e_1) throw e_1.error;
        }
      }
      return false;
    };
    Eventful.prototype.dispatchEvent = function (name, event, other) {
      const start = this._children.length - 1;
      if (start > -1) {
        for (let i = start; i > -1; i--) {
          if (this._children[i].dispatchEvent(name, event, other)) {
            return true;
          }
        }
      }
      return this.onEvent(name, event, other);
    };
    Eventful.prototype.addChild = function (eventful) {
      this._children.push(eventful);
      return this;
    };
    Eventful.prototype.clear = function () {
      this._children = [];
    };
    return Eventful;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const DEVIATION = 2;
  const FigureImp = /** @class */ (function (_super) {
    __extends(FigureImp, _super);
    function FigureImp(figure) {
      const _this = _super.call(this) || this;
      _this.attrs = figure.attrs;
      _this.styles = figure.styles;
      return _this;
    }
    FigureImp.prototype.checkEventOn = function (event) {
      return this.checkEventOnImp(event, this.attrs, this.styles);
    };
    FigureImp.prototype.setAttrs = function (attrs) {
      this.attrs = attrs;
      return this;
    };
    FigureImp.prototype.setStyles = function (styles) {
      this.styles = styles;
      return this;
    };
    FigureImp.prototype.draw = function (ctx) {
      this.drawImp(ctx, this.attrs, this.styles);
    };
    FigureImp.extend = function (figure) {
      const Custom = /** @class */ (function (_super) {
        __extends(Custom, _super);
        function Custom() {
          return (_super !== null && _super.apply(this, arguments)) || this;
        }
        Custom.prototype.checkEventOnImp = function (coordinate, attrs, styles) {
          return figure.checkEventOn(coordinate, attrs, styles);
        };
        Custom.prototype.drawImp = function (ctx, attrs, styles) {
          figure.draw(ctx, attrs, styles);
        };
        return Custom;
      })(FigureImp);
      return Custom;
    };
    return FigureImp;
  })(Eventful);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function checkCoordinateOnLine(coordinate, attrs) {
    let lines = [];
    lines = lines.concat(attrs);
    for (let i = 0; i < lines.length; i++) {
      const coordinates = lines[i].coordinates;
      if (coordinates.length > 1) {
        for (let i_1 = 1; i_1 < coordinates.length; i_1++) {
          const prevCoordinate = coordinates[i_1 - 1];
          const currentCoordinate = coordinates[i_1];
          if (prevCoordinate.x === currentCoordinate.x) {
            if (
              Math.abs(prevCoordinate.y - coordinate.y) +
                Math.abs(currentCoordinate.y - coordinate.y) -
                Math.abs(prevCoordinate.y - currentCoordinate.y) <
                DEVIATION + DEVIATION &&
              Math.abs(coordinate.x - prevCoordinate.x) < DEVIATION
            ) {
              return true;
            }
          } else {
            const kb = getLinearSlopeIntercept(prevCoordinate, currentCoordinate);
            const y = getLinearYFromSlopeIntercept(kb, coordinate);
            const yDif = Math.abs(y - coordinate.y);
            if (
              Math.abs(prevCoordinate.x - coordinate.x) +
                Math.abs(currentCoordinate.x - coordinate.x) -
                Math.abs(prevCoordinate.x - currentCoordinate.x) <
                DEVIATION + DEVIATION &&
              (yDif * yDif) / (kb[0] * kb[0] + 1) < DEVIATION * DEVIATION
            ) {
              return true;
            }
          }
        }
      }
    }
    return false;
  }
  function getLinearYFromSlopeIntercept(kb, coordinate) {
    if (kb !== null) {
      return coordinate.x * kb[0] + kb[1];
    }
    return coordinate.y;
  }
  /**
   * 获取点在两点决定的一次函数上的y值
   * @param coordinate1
   * @param coordinate2
   * @param targetCoordinate
   */
  function getLinearYFromCoordinates(coordinate1, coordinate2, targetCoordinate) {
    const kb = getLinearSlopeIntercept(coordinate1, coordinate2);
    return getLinearYFromSlopeIntercept(kb, targetCoordinate);
  }
  function getLinearSlopeIntercept(coordinate1, coordinate2) {
    const difX = coordinate1.x - coordinate2.x;
    if (difX !== 0) {
      const k = (coordinate1.y - coordinate2.y) / difX;
      const b = coordinate1.y - k * coordinate1.x;
      return [k, b];
    }
    return null;
  }
  function lineTo(ctx, coordinates, smooth) {
    const length = coordinates.length;
    const smoothParam = isNumber(smooth) ? (smooth > 0 && smooth < 1 ? smooth : 0) : smooth ? 0.5 : 0;
    if (smoothParam > 0 && length > 2) {
      let cpx0 = coordinates[0].x;
      let cpy0 = coordinates[0].y;
      for (var i = 1; i < length - 1; i++) {
        const prevCoordinate = coordinates[i - 1];
        const coordinate = coordinates[i];
        const nextCoordinate = coordinates[i + 1];
        const dx01 = coordinate.x - prevCoordinate.x;
        const dy01 = coordinate.y - prevCoordinate.y;
        const dx12 = nextCoordinate.x - coordinate.x;
        const dy12 = nextCoordinate.y - coordinate.y;
        let dx02 = nextCoordinate.x - prevCoordinate.x;
        let dy02 = nextCoordinate.y - prevCoordinate.y;
        const prevSegmentLength = Math.sqrt(dx01 * dx01 + dy01 * dy01);
        const nextSegmentLength = Math.sqrt(dx12 * dx12 + dy12 * dy12);
        const segmentLengthRatio = nextSegmentLength / (nextSegmentLength + prevSegmentLength);
        let nextCpx = coordinate.x + dx02 * smoothParam * segmentLengthRatio;
        let nextCpy = coordinate.y + dy02 * smoothParam * segmentLengthRatio;
        nextCpx = Math.min(nextCpx, Math.max(nextCoordinate.x, coordinate.x));
        nextCpy = Math.min(nextCpy, Math.max(nextCoordinate.y, coordinate.y));
        nextCpx = Math.max(nextCpx, Math.min(nextCoordinate.x, coordinate.x));
        nextCpy = Math.max(nextCpy, Math.min(nextCoordinate.y, coordinate.y));
        dx02 = nextCpx - coordinate.x;
        dy02 = nextCpy - coordinate.y;
        let cpx1 = coordinate.x - (dx02 * prevSegmentLength) / nextSegmentLength;
        let cpy1 = coordinate.y - (dy02 * prevSegmentLength) / nextSegmentLength;
        cpx1 = Math.min(cpx1, Math.max(prevCoordinate.x, coordinate.x));
        cpy1 = Math.min(cpy1, Math.max(prevCoordinate.y, coordinate.y));
        cpx1 = Math.max(cpx1, Math.min(prevCoordinate.x, coordinate.x));
        cpy1 = Math.max(cpy1, Math.min(prevCoordinate.y, coordinate.y));
        dx02 = coordinate.x - cpx1;
        dy02 = coordinate.y - cpy1;
        nextCpx = coordinate.x + (dx02 * nextSegmentLength) / prevSegmentLength;
        nextCpy = coordinate.y + (dy02 * nextSegmentLength) / prevSegmentLength;
        ctx.bezierCurveTo(cpx0, cpy0, cpx1, cpy1, coordinate.x, coordinate.y);
        cpx0 = nextCpx;
        cpy0 = nextCpy;
      }
      const lastCoordinate = coordinates[length - 1];
      ctx.bezierCurveTo(cpx0, cpy0, lastCoordinate.x, lastCoordinate.y, lastCoordinate.x, lastCoordinate.y);
    } else {
      for (var i = 1; i < length; i++) {
        ctx.lineTo(coordinates[i].x, coordinates[i].y);
      }
    }
  }
  function drawLine(ctx, attrs, styles) {
    let lines = [];
    lines = lines.concat(attrs);
    const _a = styles.style;
    const style = _a === void 0 ? exports.LineType.Solid : _a;
    const _b = styles.smooth;
    const smooth = _b === void 0 ? false : _b;
    const _c = styles.size;
    const size = _c === void 0 ? 1 : _c;
    const _d = styles.color;
    const color = _d === void 0 ? 'currentColor' : _d;
    const _e = styles.dashedValue;
    const dashedValue = _e === void 0 ? [2, 2] : _e;
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    if (style === exports.LineType.Dashed) {
      ctx.setLineDash(dashedValue);
    } else {
      ctx.setLineDash([]);
    }
    const correction = size % 2 === 1 ? 0.5 : 0;
    lines.forEach(function (_a) {
      const coordinates = _a.coordinates;
      if (coordinates.length > 1) {
        if (
          coordinates.length === 2 &&
          (coordinates[0].x === coordinates[1].x || coordinates[0].y === coordinates[1].y)
        ) {
          ctx.beginPath();
          if (coordinates[0].x === coordinates[1].x) {
            ctx.moveTo(coordinates[0].x + correction, coordinates[0].y);
            ctx.lineTo(coordinates[1].x + correction, coordinates[1].y);
          } else {
            ctx.moveTo(coordinates[0].x, coordinates[0].y + correction);
            ctx.lineTo(coordinates[1].x, coordinates[1].y + correction);
          }
          ctx.stroke();
          ctx.closePath();
        } else {
          ctx.save();
          if (size % 2 === 1) {
            ctx.translate(0.5, 0.5);
          }
          ctx.beginPath();
          ctx.moveTo(coordinates[0].x, coordinates[0].y);
          lineTo(ctx, coordinates, smooth);
          ctx.stroke();
          ctx.closePath();
          ctx.restore();
        }
      }
    });
  }
  const line = {
    name: 'line',
    checkEventOn: checkCoordinateOnLine,
    draw(ctx, attrs, styles) {
      drawLine(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * 获取平行线
   * @param coordinates
   * @param bounding
   * @param extendParallelLineCount
   * @returns {Array}
   */
  function getParallelLines(coordinates, bounding, extendParallelLineCount) {
    const count = extendParallelLineCount !== null && extendParallelLineCount !== void 0 ? extendParallelLineCount : 0;
    const lines = [];
    if (coordinates.length > 1) {
      if (coordinates[0].x === coordinates[1].x) {
        const startY = 0;
        const endY = bounding.height;
        lines.push({
          coordinates: [
            { x: coordinates[0].x, y: startY },
            { x: coordinates[0].x, y: endY }
          ]
        });
        if (coordinates.length > 2) {
          lines.push({
            coordinates: [
              { x: coordinates[2].x, y: startY },
              { x: coordinates[2].x, y: endY }
            ]
          });
          var distance = coordinates[0].x - coordinates[2].x;
          for (var i = 0; i < count; i++) {
            const d = distance * (i + 1);
            lines.push({
              coordinates: [
                { x: coordinates[0].x + d, y: startY },
                { x: coordinates[0].x + d, y: endY }
              ]
            });
          }
        }
      } else {
        const startX = 0;
        const endX = bounding.width;
        const kb = getLinearSlopeIntercept(coordinates[0], coordinates[1]);
        const k = kb[0];
        const b = kb[1];
        lines.push({
          coordinates: [
            { x: startX, y: startX * k + b },
            { x: endX, y: endX * k + b }
          ]
        });
        if (coordinates.length > 2) {
          const b1 = coordinates[2].y - k * coordinates[2].x;
          lines.push({
            coordinates: [
              { x: startX, y: startX * k + b1 },
              { x: endX, y: endX * k + b1 }
            ]
          });
          var distance = b - b1;
          for (var i = 0; i < count; i++) {
            const b2 = b + distance * (i + 1);
            lines.push({
              coordinates: [
                { x: startX, y: startX * k + b2 },
                { x: endX, y: endX * k + b2 }
              ]
            });
          }
        }
      }
    }
    return lines;
  }
  const parallelStraightLine = {
    name: 'parallelStraightLine',
    totalStep: 4,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      return [
        {
          type: 'line',
          attrs: getParallelLines(coordinates, bounding)
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const priceChannelLine = {
    name: 'priceChannelLine',
    totalStep: 4,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      return [
        {
          type: 'line',
          attrs: getParallelLines(coordinates, bounding, 1)
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const priceLine = {
    name: 'priceLine',
    totalStep: 2,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      let _b;
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      const precision = _a.precision;
      const overlay = _a.overlay;
      const thousandsSeparator = _a.thousandsSeparator;
      const decimalFoldThreshold = _a.decimalFoldThreshold;
      const yAxis = _a.yAxis;
      const _c = overlay.points[0].value;
      const value = _c === void 0 ? 0 : _c;
      const currentPrecision = (
        (_b = yAxis === null || yAxis === void 0 ? void 0 : yAxis.isInCandle()) !== null && _b !== void 0 ? _b : true
      )
        ? precision.price
        : precision.excludePriceVolumeMax;
      return [
        {
          type: 'line',
          attrs: { coordinates: [coordinates[0], { x: bounding.width, y: coordinates[0].y }] }
        },
        {
          type: 'text',
          ignoreEvent: true,
          attrs: {
            x: coordinates[0].x,
            y: coordinates[0].y,
            text: formatFoldDecimal(
              formatThousands(value.toFixed(currentPrecision), thousandsSeparator),
              decimalFoldThreshold
            ),
            baseline: 'bottom'
          }
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function getRayLine(coordinates, bounding) {
    if (coordinates.length > 1) {
      let coordinate = void 0;
      if (coordinates[0].x === coordinates[1].x && coordinates[0].y !== coordinates[1].y) {
        if (coordinates[0].y < coordinates[1].y) {
          coordinate = {
            x: coordinates[0].x,
            y: bounding.height
          };
        } else {
          coordinate = {
            x: coordinates[0].x,
            y: 0
          };
        }
      } else if (coordinates[0].x > coordinates[1].x) {
        coordinate = {
          x: 0,
          y: getLinearYFromCoordinates(coordinates[0], coordinates[1], { x: 0, y: coordinates[0].y })
        };
      } else {
        coordinate = {
          x: bounding.width,
          y: getLinearYFromCoordinates(coordinates[0], coordinates[1], { x: bounding.width, y: coordinates[0].y })
        };
      }
      return { coordinates: [coordinates[0], coordinate] };
    }
    return [];
  }
  const rayLine = {
    name: 'rayLine',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      return [
        {
          type: 'line',
          attrs: getRayLine(coordinates, bounding)
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const segment = {
    name: 'segment',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      if (coordinates.length === 2) {
        return [
          {
            type: 'line',
            attrs: { coordinates }
          }
        ];
      }
      return [];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const straightLine = {
    name: 'straightLine',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      if (coordinates.length === 2) {
        if (coordinates[0].x === coordinates[1].x) {
          return [
            {
              type: 'line',
              attrs: {
                coordinates: [
                  {
                    x: coordinates[0].x,
                    y: 0
                  },
                  {
                    x: coordinates[0].x,
                    y: bounding.height
                  }
                ]
              }
            }
          ];
        }
        return [
          {
            type: 'line',
            attrs: {
              coordinates: [
                {
                  x: 0,
                  y: getLinearYFromCoordinates(coordinates[0], coordinates[1], { x: 0, y: coordinates[0].y })
                },
                {
                  x: bounding.width,
                  y: getLinearYFromCoordinates(coordinates[0], coordinates[1], {
                    x: bounding.width,
                    y: coordinates[0].y
                  })
                }
              ]
            }
          }
        ];
      }
      return [];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const verticalRayLine = {
    name: 'verticalRayLine',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      if (coordinates.length === 2) {
        const coordinate = { x: coordinates[0].x, y: 0 };
        if (coordinates[0].y < coordinates[1].y) {
          coordinate.y = bounding.height;
        }
        return [
          {
            type: 'line',
            attrs: { coordinates: [coordinates[0], coordinate] }
          }
        ];
      }
      return [];
    },
    performEventPressedMove(_a) {
      const points = _a.points;
      const performPoint = _a.performPoint;
      points[0].timestamp = performPoint.timestamp;
      points[0].dataIndex = performPoint.dataIndex;
      points[1].timestamp = performPoint.timestamp;
      points[1].dataIndex = performPoint.dataIndex;
    },
    performEventMoveForDrawing(_a) {
      const currentStep = _a.currentStep;
      const points = _a.points;
      const performPoint = _a.performPoint;
      if (currentStep === 2) {
        points[0].timestamp = performPoint.timestamp;
        points[0].dataIndex = performPoint.dataIndex;
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const verticalSegment = {
    name: 'verticalSegment',
    totalStep: 3,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      if (coordinates.length === 2) {
        return [
          {
            type: 'line',
            attrs: { coordinates }
          }
        ];
      }
      return [];
    },
    performEventPressedMove(_a) {
      const points = _a.points;
      const performPoint = _a.performPoint;
      points[0].timestamp = performPoint.timestamp;
      points[0].dataIndex = performPoint.dataIndex;
      points[1].timestamp = performPoint.timestamp;
      points[1].dataIndex = performPoint.dataIndex;
    },
    performEventMoveForDrawing(_a) {
      const currentStep = _a.currentStep;
      const points = _a.points;
      const performPoint = _a.performPoint;
      if (currentStep === 2) {
        points[0].timestamp = performPoint.timestamp;
        points[0].dataIndex = performPoint.dataIndex;
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const verticalStraightLine = {
    name: 'verticalStraightLine',
    totalStep: 2,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures(_a) {
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      return [
        {
          type: 'line',
          attrs: {
            coordinates: [
              {
                x: coordinates[0].x,
                y: 0
              },
              {
                x: coordinates[0].x,
                y: bounding.height
              }
            ]
          }
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const simpleAnnotation = {
    name: 'simpleAnnotation',
    totalStep: 2,
    styles: {
      line: { style: exports.LineType.Dashed }
    },
    createPointFigures(_a) {
      let _b;
      const overlay = _a.overlay;
      const coordinates = _a.coordinates;
      let text;
      if (isValid(overlay.extendData)) {
        if (!isFunction(overlay.extendData)) {
          text = (_b = overlay.extendData) !== null && _b !== void 0 ? _b : '';
        } else {
          text = overlay.extendData(overlay);
        }
      }
      const startX = coordinates[0].x;
      const startY = coordinates[0].y - 6;
      const lineEndY = startY - 50;
      const arrowEndY = lineEndY - 5;
      return [
        {
          type: 'line',
          attrs: {
            coordinates: [
              { x: startX, y: startY },
              { x: startX, y: lineEndY }
            ]
          },
          ignoreEvent: true
        },
        {
          type: 'polygon',
          attrs: {
            coordinates: [
              { x: startX, y: lineEndY },
              { x: startX - 4, y: arrowEndY },
              { x: startX + 4, y: arrowEndY }
            ]
          },
          ignoreEvent: true
        },
        {
          type: 'text',
          attrs: {
            x: startX,
            y: arrowEndY,
            text: text !== null && text !== void 0 ? text : '',
            align: 'center',
            baseline: 'bottom'
          },
          ignoreEvent: true
        }
      ];
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const simpleTag = {
    name: 'simpleTag',
    totalStep: 2,
    styles: {
      line: { style: exports.LineType.Dashed }
    },
    createPointFigures(_a) {
      const bounding = _a.bounding;
      const coordinates = _a.coordinates;
      return {
        type: 'line',
        attrs: {
          coordinates: [
            { x: 0, y: coordinates[0].y },
            { x: bounding.width, y: coordinates[0].y }
          ]
        },
        ignoreEvent: true
      };
    },
    createYAxisFigures(_a) {
      let _b;
      let _c;
      const overlay = _a.overlay;
      const coordinates = _a.coordinates;
      const bounding = _a.bounding;
      const yAxis = _a.yAxis;
      const precision = _a.precision;
      const isFromZero =
        (_b = yAxis === null || yAxis === void 0 ? void 0 : yAxis.isFromZero()) !== null && _b !== void 0 ? _b : false;
      let textAlign;
      let x;
      if (isFromZero) {
        textAlign = 'left';
        x = 0;
      } else {
        textAlign = 'right';
        x = bounding.width;
      }
      let text;
      if (isValid(overlay.extendData)) {
        if (!isFunction(overlay.extendData)) {
          text = (_c = overlay.extendData) !== null && _c !== void 0 ? _c : '';
        } else {
          text = overlay.extendData(overlay);
        }
      }
      if (!isValid(text) && isNumber(overlay.points[0].value)) {
        text = formatPrecision(overlay.points[0].value, precision.price);
      }
      return {
        type: 'text',
        attrs: {
          x,
          y: coordinates[0].y,
          text: text !== null && text !== void 0 ? text : '',
          align: textAlign,
          baseline: 'middle'
        }
      };
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const overlays = {};
  const extensions$1 = [
    fibonacciLine,
    horizontalRayLine,
    horizontalSegment,
    horizontalStraightLine,
    parallelStraightLine,
    priceChannelLine,
    priceLine,
    rayLine,
    segment,
    straightLine,
    verticalRayLine,
    verticalSegment,
    verticalStraightLine,
    simpleAnnotation,
    simpleTag
  ];
  extensions$1.forEach(function (template) {
    overlays[template.name] = OverlayImp.extend(template);
  });
  function registerOverlay(template) {
    overlays[template.name] = OverlayImp.extend(template);
  }
  function getOverlayInnerClass(name) {
    let _a;
    return (_a = overlays[name]) !== null && _a !== void 0 ? _a : null;
  }
  function getOverlayClass(name) {
    let _a;
    return (_a = overlays[name]) !== null && _a !== void 0 ? _a : null;
  }
  function getSupportedOverlays() {
    return Object.keys(overlays);
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const PANE_MIN_HEIGHT = 30;
  const PANE_DEFAULT_HEIGHT = 100;
  const PaneIdConstants = {
    CANDLE: 'candle_pane',
    INDICATOR: 'indicator_pane_',
    X_AXIS: 'x_axis_pane'
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const OverlayStore = /** @class */ (function () {
    function OverlayStore(chartStore) {
      this._instances = new Map();
      /**
       * Overlay information in painting
       */
      this._progressInstanceInfo = null;
      /**
       * Overlay information by the mouse pressed
       */
      this._pressedInstanceInfo = {
        paneId: '',
        instance: null,
        figureType: 0 /* EventOverlayInfoFigureType.None */,
        figureKey: '',
        figureIndex: -1,
        attrsIndex: -1
      };
      /**
       * Overlay information by hover
       */
      this._hoverInstanceInfo = {
        paneId: '',
        instance: null,
        figureType: 0 /* EventOverlayInfoFigureType.None */,
        figureKey: '',
        figureIndex: -1,
        attrsIndex: -1
      };
      /**
       * Overlay information by the mouse click
       */
      this._clickInstanceInfo = {
        paneId: '',
        instance: null,
        figureType: 0 /* EventOverlayInfoFigureType.None */,
        figureKey: '',
        figureIndex: -1,
        attrsIndex: -1
      };
      this._chartStore = chartStore;
    }
    OverlayStore.prototype._overrideInstance = function (instance, overlay) {
      const id = overlay.id;
      const groupId = overlay.groupId;
      const points = overlay.points;
      const styles = overlay.styles;
      const lock = overlay.lock;
      const visible = overlay.visible;
      const zLevel = overlay.zLevel;
      const mode = overlay.mode;
      const modeSensitivity = overlay.modeSensitivity;
      const extendData = overlay.extendData;
      const onDrawStart = overlay.onDrawStart;
      const onDrawing = overlay.onDrawing;
      const onDrawEnd = overlay.onDrawEnd;
      const onClick = overlay.onClick;
      const onDoubleClick = overlay.onDoubleClick;
      const onRightClick = overlay.onRightClick;
      const onPressedMoveStart = overlay.onPressedMoveStart;
      const onPressedMoving = overlay.onPressedMoving;
      const onPressedMoveEnd = overlay.onPressedMoveEnd;
      const onMouseEnter = overlay.onMouseEnter;
      const onMouseLeave = overlay.onMouseLeave;
      const onRemoved = overlay.onRemoved;
      const onSelected = overlay.onSelected;
      const onDeselected = overlay.onDeselected;
      let updateFlag = false;
      let sortFlag = false;
      if (isString(id)) {
        instance.setId(id);
      }
      if (isString(groupId)) {
        instance.setGroupId(groupId);
      }
      if (isArray(points) && instance.setPoints(points)) {
        updateFlag = true;
      }
      if (isValid(styles) && instance.setStyles(styles)) {
        updateFlag = true;
      }
      if (isBoolean(lock)) {
        instance.setLock(lock);
      }
      if (isBoolean(visible) && instance.setVisible(visible)) {
        updateFlag = true;
      }
      if (isNumber(zLevel) && instance.setZLevel(zLevel)) {
        updateFlag = true;
        sortFlag = true;
      }
      if (isValid(mode)) {
        instance.setMode(mode);
      }
      if (isNumber(modeSensitivity)) {
        instance.setModeSensitivity(modeSensitivity);
      }
      if (extendData !== undefined && instance.setExtendData(extendData)) {
        updateFlag = true;
      }
      if (onDrawStart !== undefined) {
        instance.setOnDrawStartCallback(onDrawStart);
      }
      if (onDrawing !== undefined) {
        instance.setOnDrawingCallback(onDrawing);
      }
      if (onDrawEnd !== undefined) {
        instance.setOnDrawEndCallback(onDrawEnd);
      }
      if (onClick !== undefined) {
        instance.setOnClickCallback(onClick);
      }
      if (onDoubleClick !== undefined) {
        instance.setOnDoubleClickCallback(onDoubleClick);
      }
      if (onRightClick !== undefined) {
        instance.setOnRightClickCallback(onRightClick);
      }
      if (onPressedMoveStart !== undefined) {
        instance.setOnPressedMoveStartCallback(onPressedMoveStart);
      }
      if (onPressedMoving !== undefined) {
        instance.setOnPressedMovingCallback(onPressedMoving);
      }
      if (onPressedMoveEnd !== undefined) {
        instance.setOnPressedMoveEndCallback(onPressedMoveEnd);
      }
      if (onMouseEnter !== undefined) {
        instance.setOnMouseEnterCallback(onMouseEnter);
      }
      if (onMouseLeave !== undefined) {
        instance.setOnMouseLeaveCallback(onMouseLeave);
      }
      if (onRemoved !== undefined) {
        instance.setOnRemovedCallback(onRemoved);
      }
      if (onSelected !== undefined) {
        instance.setOnSelectedCallback(onSelected);
      }
      if (onDeselected !== undefined) {
        instance.setOnDeselectedCallback(onDeselected);
      }
      return [updateFlag, sortFlag];
    };
    OverlayStore.prototype.getInstanceById = function (id) {
      let _a;
      let e_1;
      try {
        for (var _b = __values(this._instances), _c = _b.next(); !_c.done; _c = _b.next()) {
          const entry = _c.value;
          const paneShapes = entry[1];
          const overlay = paneShapes.find(function (s) {
            return s.id === id;
          });
          if (isValid(overlay)) {
            return overlay;
          }
        }
      } catch (e_1_1) {
        e_1 = { error: e_1_1 };
      } finally {
        try {
          if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
        } finally {
          if (e_1) throw e_1.error;
        }
      }
      if (this._progressInstanceInfo !== null) {
        if (this._progressInstanceInfo.instance.id === id) {
          return this._progressInstanceInfo.instance;
        }
      }
      return null;
    };
    OverlayStore.prototype._sort = function (paneId) {
      let _a;
      if (isString(paneId)) {
        (_a = this._instances.get(paneId)) === null || _a === void 0
          ? void 0
          : _a.sort(function (o1, o2) {
              return o1.zLevel - o2.zLevel;
            });
      } else {
        this._instances.forEach(function (paneInstances) {
          paneInstances.sort(function (o1, o2) {
            return o1.zLevel - o2.zLevel;
          });
        });
      }
    };
    OverlayStore.prototype.addInstances = function (overlays, paneId, appointPaneFlag) {
      const _this = this;
      const ids = overlays.map(function (overlay) {
        let _a;
        let _b;
        let _c;
        let _d;
        const id = (_a = overlay.id) !== null && _a !== void 0 ? _a : createId(OVERLAY_ID_PREFIX);
        if (_this.getInstanceById(id) === null) {
          const OverlayClazz = getOverlayInnerClass(overlay.name);
          if (OverlayClazz !== null) {
            const instance = new OverlayClazz();
            instance.setPaneId(paneId);
            const groupId = (_b = overlay.groupId) !== null && _b !== void 0 ? _b : id;
            overlay.id = id;
            overlay.groupId = groupId;
            _this._overrideInstance(instance, overlay);
            if (instance.isDrawing()) {
              _this._progressInstanceInfo = { paneId, instance, appointPaneFlag };
            } else {
              if (!_this._instances.has(paneId)) {
                _this._instances.set(paneId, []);
              }
              (_c = _this._instances.get(paneId)) === null || _c === void 0 ? void 0 : _c.push(instance);
            }
            if (instance.isStart()) {
              (_d = instance.onDrawStart) === null || _d === void 0 ? void 0 : _d.call(instance, { overlay: instance });
            }
            return id;
          }
        }
        return null;
      });
      if (
        ids.some(function (id) {
          return id !== null;
        })
      ) {
        this._sort();
        const chart = this._chartStore.getChart();
        chart.updatePane(1 /* UpdateLevel.Overlay */, paneId);
        chart.updatePane(1 /* UpdateLevel.Overlay */, PaneIdConstants.X_AXIS);
      }
      return ids;
    };
    OverlayStore.prototype.getProgressInstanceInfo = function () {
      return this._progressInstanceInfo;
    };
    OverlayStore.prototype.progressInstanceComplete = function () {
      let _a;
      if (this._progressInstanceInfo !== null) {
        const _b = this._progressInstanceInfo;
        const instance = _b.instance;
        const paneId = _b.paneId;
        if (!instance.isDrawing()) {
          if (!this._instances.has(paneId)) {
            this._instances.set(paneId, []);
          }
          (_a = this._instances.get(paneId)) === null || _a === void 0 ? void 0 : _a.push(instance);
          this._sort(paneId);
          this._progressInstanceInfo = null;
        }
      }
    };
    OverlayStore.prototype.updateProgressInstanceInfo = function (paneId, appointPaneFlag) {
      if (this._progressInstanceInfo !== null) {
        if (isBoolean(appointPaneFlag) && appointPaneFlag) {
          this._progressInstanceInfo.appointPaneFlag = appointPaneFlag;
        }
        this._progressInstanceInfo.paneId = paneId;
        this._progressInstanceInfo.instance.setPaneId(paneId);
      }
    };
    OverlayStore.prototype.getInstances = function (paneId) {
      let _a;
      if (!isString(paneId)) {
        let instances_1 = [];
        this._instances.forEach(function (paneInstances) {
          instances_1 = instances_1.concat(paneInstances);
        });
        return instances_1;
      }
      return (_a = this._instances.get(paneId)) !== null && _a !== void 0 ? _a : [];
    };
    OverlayStore.prototype.override = function (overlay) {
      const _this = this;
      const id = overlay.id;
      const groupId = overlay.groupId;
      const name = overlay.name;
      let updateFlag = false;
      let sortFlag = false;
      const setFlag = function (instance) {
        const flags = _this._overrideInstance(instance, overlay);
        if (flags[0]) {
          updateFlag = true;
        }
        if (flags[1]) {
          sortFlag = true;
        }
      };
      if (isString(id)) {
        const instance = this.getInstanceById(id);
        if (instance !== null) {
          setFlag(instance);
        }
      } else {
        const nameValid_1 = isString(name);
        const groupIdValid_1 = isString(groupId);
        this._instances.forEach(function (paneInstances) {
          paneInstances.forEach(function (instance) {
            if (
              (nameValid_1 && instance.name === name) ||
              (groupIdValid_1 && instance.groupId === groupId) ||
              (!nameValid_1 && !groupIdValid_1)
            ) {
              setFlag(instance);
            }
          });
        });
        if (this._progressInstanceInfo !== null) {
          const progressInstance = this._progressInstanceInfo.instance;
          if (
            (nameValid_1 && progressInstance.name === name) ||
            (groupIdValid_1 && progressInstance.groupId === groupId) ||
            (!nameValid_1 && !groupIdValid_1)
          ) {
            setFlag(progressInstance);
          }
        }
      }
      if (sortFlag) {
        this._sort();
      }
      if (updateFlag) {
        this._chartStore.getChart().updatePane(1 /* UpdateLevel.Overlay */);
      }
    };
    OverlayStore.prototype.removeInstance = function (overlayRemove) {
      let _a;
      let e_2;
      let _b;
      const match = function (remove, overlay) {
        if (isString(remove.id)) {
          if (overlay.id !== remove.id) {
            return false;
          }
        } else if (isString(remove.groupId)) {
          if (overlay.groupId !== remove.groupId) {
            return false;
          }
        } else if (isString(remove.name)) {
          if (overlay.name !== remove.name) {
            return false;
          }
        }
        return true;
      };
      const updatePaneIds = [];
      const overlayRemoveValid = isValid(overlayRemove);
      if (this._progressInstanceInfo !== null) {
        const instance = this._progressInstanceInfo.instance;
        if (!overlayRemoveValid || (overlayRemoveValid && match(overlayRemove, instance))) {
          updatePaneIds.push(this._progressInstanceInfo.paneId);
          (_b = instance.onRemoved) === null || _b === void 0 ? void 0 : _b.call(instance, { overlay: instance });
          this._progressInstanceInfo = null;
        }
      }
      if (overlayRemoveValid) {
        const instances = new Map();
        const _loop_1 = function (entry) {
          const paneInstances = entry[1];
          const newPaneInstances = paneInstances.filter(function (instance) {
            let _a;
            if (match(overlayRemove, instance)) {
              if (!updatePaneIds.includes(entry[0])) {
                updatePaneIds.push(entry[0]);
              }
              (_a = instance.onRemoved) === null || _a === void 0 ? void 0 : _a.call(instance, { overlay: instance });
              return false;
            }
            return true;
          });
          if (newPaneInstances.length > 0) {
            instances.set(entry[0], newPaneInstances);
          }
        };
        try {
          for (var _c = __values(this._instances), _d = _c.next(); !_d.done; _d = _c.next()) {
            const entry = _d.value;
            _loop_1(entry);
          }
        } catch (e_2_1) {
          e_2 = { error: e_2_1 };
        } finally {
          try {
            if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
          } finally {
            if (e_2) throw e_2.error;
          }
        }
        this._instances = instances;
      } else {
        this._instances.forEach(function (paneInstances, paneId) {
          updatePaneIds.push(paneId);
          paneInstances.forEach(function (instance) {
            let _a;
            (_a = instance.onRemoved) === null || _a === void 0 ? void 0 : _a.call(instance, { overlay: instance });
          });
        });
        this._instances.clear();
      }
      if (updatePaneIds.length > 0) {
        const chart_1 = this._chartStore.getChart();
        updatePaneIds.forEach(function (paneId) {
          chart_1.updatePane(1 /* UpdateLevel.Overlay */, paneId);
        });
        chart_1.updatePane(1 /* UpdateLevel.Overlay */, PaneIdConstants.X_AXIS);
      }
    };
    OverlayStore.prototype.setPressedInstanceInfo = function (info) {
      this._pressedInstanceInfo = info;
    };
    OverlayStore.prototype.getPressedInstanceInfo = function () {
      return this._pressedInstanceInfo;
    };
    OverlayStore.prototype.updatePointPosition = function (dataChangeLength, type) {
      if (dataChangeLength > 0) {
        const dataList_1 = this._chartStore.getDataList();
        this._instances.forEach(function (overlays) {
          overlays.forEach(function (o) {
            const points = o.points;
            points.forEach(function (point) {
              if (!isValid(point.timestamp) && isValid(point.dataIndex)) {
                if (type === LoadDataType.Forward) {
                  point.dataIndex += dataChangeLength;
                }
                const data = dataList_1[point.dataIndex];
                point.timestamp = data === null || data === void 0 ? void 0 : data.timestamp;
              }
            });
          });
        });
      }
    };
    OverlayStore.prototype.setHoverInstanceInfo = function (info, event) {
      let _a;
      let _b;
      const _c = this._hoverInstanceInfo;
      const instance = _c.instance;
      const figureType = _c.figureType;
      const figureKey = _c.figureKey;
      const figureIndex = _c.figureIndex;
      if (
        (instance === null || instance === void 0 ? void 0 : instance.id) !==
          ((_a = info.instance) === null || _a === void 0 ? void 0 : _a.id) ||
        figureType !== info.figureType ||
        figureIndex !== info.figureIndex
      ) {
        this._hoverInstanceInfo = info;
        if (
          (instance === null || instance === void 0 ? void 0 : instance.id) !==
          ((_b = info.instance) === null || _b === void 0 ? void 0 : _b.id)
        ) {
          let ignoreUpdateFlag = false;
          let sortFlag = false;
          if (instance !== null) {
            sortFlag = true;
            if (isFunction(instance.onMouseLeave)) {
              instance.onMouseLeave({ overlay: instance, figureKey, figureIndex, ...event });
              ignoreUpdateFlag = true;
            }
          }
          if (info.instance !== null) {
            sortFlag = true;
            info.instance.setZLevel(OVERLAY_ACTIVE_Z_LEVEL);
            if (isFunction(info.instance.onMouseEnter)) {
              info.instance.onMouseEnter({
                overlay: info.instance,
                figureKey: info.figureKey,
                figureIndex: info.figureIndex,
                ...event
              });
              ignoreUpdateFlag = true;
            }
          }
          if (sortFlag) {
            this._sort();
          }
          if (!ignoreUpdateFlag) {
            this._chartStore.getChart().updatePane(1 /* UpdateLevel.Overlay */);
          }
        }
      }
    };
    OverlayStore.prototype.getHoverInstanceInfo = function () {
      return this._hoverInstanceInfo;
    };
    OverlayStore.prototype.setClickInstanceInfo = function (info, event) {
      let _a;
      let _b;
      let _c;
      let _d;
      let _e;
      let _f;
      let _g;
      let _h;
      let _j;
      const _k = this._clickInstanceInfo;
      const paneId = _k.paneId;
      const instance = _k.instance;
      const figureType = _k.figureType;
      const figureKey = _k.figureKey;
      const figureIndex = _k.figureIndex;
      if (
        !((_b = (_a = info.instance) === null || _a === void 0 ? void 0 : _a.isDrawing()) !== null && _b !== void 0
          ? _b
          : false)
      ) {
        (_d = (_c = info.instance) === null || _c === void 0 ? void 0 : _c.onClick) === null || _d === void 0
          ? void 0
          : _d.call(_c, { overlay: info.instance, figureKey: info.figureKey, figureIndex: info.figureIndex, ...event });
      }
      if (
        (instance === null || instance === void 0 ? void 0 : instance.id) !==
          ((_e = info.instance) === null || _e === void 0 ? void 0 : _e.id) ||
        figureType !== info.figureType ||
        figureIndex !== info.figureIndex
      ) {
        this._clickInstanceInfo = info;
        if (
          (instance === null || instance === void 0 ? void 0 : instance.id) !==
          ((_f = info.instance) === null || _f === void 0 ? void 0 : _f.id)
        ) {
          (_g = instance === null || instance === void 0 ? void 0 : instance.onDeselected) === null || _g === void 0
            ? void 0
            : _g.call(instance, { overlay: instance, figureKey, figureIndex, ...event });
          (_j = (_h = info.instance) === null || _h === void 0 ? void 0 : _h.onSelected) === null || _j === void 0
            ? void 0
            : _j.call(_h, {
                overlay: info.instance,
                figureKey: info.figureKey,
                figureIndex: info.figureIndex,
                ...event
              });
          const chart = this._chartStore.getChart();
          chart.updatePane(1 /* UpdateLevel.Overlay */, info.paneId);
          if (paneId !== info.paneId) {
            chart.updatePane(1 /* UpdateLevel.Overlay */, paneId);
          }
          chart.updatePane(1 /* UpdateLevel.Overlay */, PaneIdConstants.X_AXIS);
        }
      }
    };
    OverlayStore.prototype.getClickInstanceInfo = function () {
      return this._clickInstanceInfo;
    };
    OverlayStore.prototype.isEmpty = function () {
      return this._instances.size === 0 && this._progressInstanceInfo === null;
    };
    OverlayStore.prototype.isDrawing = function () {
      let _a;
      let _b;
      return (
        this._progressInstanceInfo !== null &&
        ((_b = (_a = this._progressInstanceInfo) === null || _a === void 0 ? void 0 : _a.instance.isDrawing()) !==
          null && _b !== void 0
          ? _b
          : false)
      );
    };
    return OverlayStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const ActionStore = /** @class */ (function () {
    function ActionStore() {
      /**
       * Chart action map
       */
      this._actions = new Map();
    }
    ActionStore.prototype.execute = function (type, data) {
      let _a;
      (_a = this._actions.get(type)) === null || _a === void 0 ? void 0 : _a.execute(data);
    };
    ActionStore.prototype.subscribe = function (type, callback) {
      let _a;
      if (!this._actions.has(type)) {
        this._actions.set(type, new Delegate());
      }
      (_a = this._actions.get(type)) === null || _a === void 0 ? void 0 : _a.subscribe(callback);
    };
    /**
     * 取消事件订阅
     * @param type
     * @param callback
     * @return {boolean}
     */
    ActionStore.prototype.unsubscribe = function (type, callback) {
      const action = this._actions.get(type);
      if (isValid(action)) {
        action.unsubscribe(callback);
        if (action.isEmpty()) {
          this._actions.delete(type);
        }
      }
    };
    ActionStore.prototype.has = function (type) {
      const action = this._actions.get(type);
      return isValid(action) && !action.isEmpty();
    };
    return ActionStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const light = {
    grid: {
      horizontal: {
        color: '#EDEDED'
      },
      vertical: {
        color: '#EDEDED'
      }
    },
    candle: {
      priceMark: {
        high: {
          color: '#76808F'
        },
        low: {
          color: '#76808F'
        }
      },
      tooltip: {
        rect: {
          color: '#FEFEFE',
          borderColor: '#F2F3F5'
        },
        text: {
          color: '#76808F'
        }
      }
    },
    indicator: {
      tooltip: {
        text: {
          color: '#76808F'
        }
      }
    },
    xAxis: {
      axisLine: {
        color: '#DDDDDD'
      },
      tickText: {
        color: '#76808F'
      },
      tickLine: {
        color: '#DDDDDD'
      }
    },
    yAxis: {
      axisLine: {
        color: '#DDDDDD'
      },
      tickText: {
        color: '#76808F'
      },
      tickLine: {
        color: '#DDDDDD'
      }
    },
    separator: {
      color: '#DDDDDD'
    },
    crosshair: {
      horizontal: {
        line: {
          color: '#76808F'
        },
        text: {
          borderColor: '#686D76',
          backgroundColor: '#686D76'
        }
      },
      vertical: {
        line: {
          color: '#76808F'
        },
        text: {
          borderColor: '#686D76',
          backgroundColor: '#686D76'
        }
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const dark = {
    grid: {
      horizontal: {
        color: '#292929'
      },
      vertical: {
        color: '#292929'
      }
    },
    candle: {
      priceMark: {
        high: {
          color: '#929AA5'
        },
        low: {
          color: '#929AA5'
        }
      },
      tooltip: {
        rect: {
          color: 'rgba(10, 10, 10, .6)',
          borderColor: 'rgba(10, 10, 10, .6)'
        },
        text: {
          color: '#929AA5'
        }
      }
    },
    indicator: {
      tooltip: {
        text: {
          color: '#929AA5'
        }
      }
    },
    xAxis: {
      axisLine: {
        color: '#333333'
      },
      tickText: {
        color: '#929AA5'
      },
      tickLine: {
        color: '#333333'
      }
    },
    yAxis: {
      axisLine: {
        color: '#333333'
      },
      tickText: {
        color: '#929AA5'
      },
      tickLine: {
        color: '#333333'
      }
    },
    separator: {
      color: '#333333'
    },
    crosshair: {
      horizontal: {
        line: {
          color: '#929AA5'
        },
        text: {
          borderColor: '#373a40',
          backgroundColor: '#373a40'
        }
      },
      vertical: {
        line: {
          color: '#929AA5'
        },
        text: {
          borderColor: '#373a40',
          backgroundColor: '#373a40'
        }
      }
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const styles = {
    light,
    dark
  };
  function registerStyles(name, ss) {
    styles[name] = ss;
  }
  function getStyles(name) {
    let _a;
    return (_a = styles[name]) !== null && _a !== void 0 ? _a : null;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const ChartStore = /** @class */ (function () {
    function ChartStore(chart, options) {
      /**
       * Style config
       */
      this._styles = getDefaultStyles();
      /**
       * Custom api
       */
      this._customApi = getDefaultCustomApi();
      /**
       * language
       */
      this._locale = defaultLocale;
      /**
       * Price and volume precision
       */
      this._precision = { price: 2, volume: 0 };
      /**
       * Thousands separator
       */
      this._thousandsSeparator = ',';
      // Decimal fold threshold
      this._decimalFoldThreshold = 3;
      /**
       * Data source
       */
      this._dataList = [];
      /**
       * Load more data callback
       * Since v9.8.0 deprecated, since v10 removed
       * @deprecated
       */
      this._loadMoreCallback = null;
      /**
       * Load data callback
       */
      this._loadDataCallback = null;
      /**
       * Is loading data flag
       */
      this._loading = true;
      /**
       * Whether there are forward more flag
       */
      this._forwardMore = true;
      /**
       * Whether there are forward more flag
       */
      this._backwardMore = true;
      /**
       * Time scale store
       */
      this._timeScaleStore = new TimeScaleStore(this);
      /**
       * Indicator store
       */
      this._indicatorStore = new IndicatorStore(this);
      /**
       * Overlay store
       */
      this._overlayStore = new OverlayStore(this);
      /**
       * Tooltip store
       */
      this._tooltipStore = new TooltipStore(this);
      /**
       * Chart action store
       */
      this._actionStore = new ActionStore();
      /**
       * Visible data array
       */
      this._visibleDataList = [];
      this._chart = chart;
      this.setOptions(options);
    }
    /**
     * @description Adjust visible data
     * @return {*}
     */
    ChartStore.prototype.adjustVisibleDataList = function () {
      this._visibleDataList = [];
      const _a = this._timeScaleStore.getVisibleRange();
      const realFrom = _a.realFrom;
      const realTo = _a.realTo;
      for (let i = realFrom; i < realTo; i++) {
        const kLineData = this._dataList[i];
        const x = this._timeScaleStore.dataIndexToCoordinate(i);
        this._visibleDataList.push({
          dataIndex: i,
          x,
          data: kLineData
        });
      }
    };
    ChartStore.prototype.setOptions = function (options) {
      let _a;
      let _b;
      let _c;
      let _d;
      if (isValid(options)) {
        const locale = options.locale;
        const timezone = options.timezone;
        const styles = options.styles;
        const customApi = options.customApi;
        const thousandsSeparator = options.thousandsSeparator;
        const decimalFoldThreshold = options.decimalFoldThreshold;
        if (isString(locale)) {
          this._locale = locale;
        }
        if (isString(timezone)) {
          this._timeScaleStore.setTimezone(timezone);
        }
        if (isValid(styles)) {
          let ss = null;
          if (isString(styles)) {
            ss = getStyles(styles);
          } else {
            ss = styles;
          }
          merge(this._styles, ss);
          // `candle.tooltip.custom` should override
          if (
            isArray(
              (_b =
                (_a = ss === null || ss === void 0 ? void 0 : ss.candle) === null || _a === void 0
                  ? void 0
                  : _a.tooltip) === null || _b === void 0
                ? void 0
                : _b.custom
            )
          ) {
            this._styles.candle.tooltip.custom =
              (_d =
                (_c = ss === null || ss === void 0 ? void 0 : ss.candle) === null || _c === void 0
                  ? void 0
                  : _c.tooltip) === null || _d === void 0
                ? void 0
                : _d.custom;
          }
        }
        if (isValid(customApi)) {
          merge(this._customApi, customApi);
        }
        if (isString(thousandsSeparator)) {
          this._thousandsSeparator = thousandsSeparator;
        }
        if (isNumber(decimalFoldThreshold) && decimalFoldThreshold > 0) {
          this._decimalFoldThreshold = decimalFoldThreshold;
        }
      }
      return this;
    };
    ChartStore.prototype.getStyles = function () {
      return this._styles;
    };
    ChartStore.prototype.getLocale = function () {
      return this._locale;
    };
    ChartStore.prototype.getCustomApi = function () {
      return this._customApi;
    };
    ChartStore.prototype.getThousandsSeparator = function () {
      return this._thousandsSeparator;
    };
    ChartStore.prototype.getDecimalFoldThreshold = function () {
      return this._decimalFoldThreshold;
    };
    ChartStore.prototype.getPrecision = function () {
      return this._precision;
    };
    ChartStore.prototype.setPrecision = function (precision) {
      this._precision = precision;
      this._indicatorStore.synchronizeSeriesPrecision();
      return this;
    };
    ChartStore.prototype.getDataList = function () {
      return this._dataList;
    };
    ChartStore.prototype.getVisibleFirstData = function () {
      let _a;
      const from = this._timeScaleStore.getVisibleRange().from;
      return (_a = this._dataList[from]) !== null && _a !== void 0 ? _a : null;
    };
    ChartStore.prototype.getVisibleDataList = function () {
      return this._visibleDataList;
    };
    ChartStore.prototype.addData = function (data, type, more) {
      return __awaiter(this, void 0, void 0, function () {
        let adjustFlag;
        let dataCount;
        let dataLengthChange;
        let lastBarRightSideDiffBarCount;
        let lastDataTimestamp;
        let success;
        let timestamp;
        return __generator(this, function (_b) {
          switch (_b.label) {
            case 0:
              success = false;
              adjustFlag = false;
              dataLengthChange = 0;
              if (isArray(data)) {
                dataLengthChange = data.length;
                switch (type) {
                  case LoadDataType.Init: {
                    this.clear();
                    this._dataList = data;
                    this._forwardMore = more !== null && more !== void 0 ? more : true;
                    this._timeScaleStore.resetOffsetRightDistance();
                    adjustFlag = true;
                    break;
                  }
                  case LoadDataType.Backward: {
                    this._dataList = this._dataList.concat(data);
                    this._backwardMore = more !== null && more !== void 0 ? more : false;
                    adjustFlag = dataLengthChange > 0;
                    break;
                  }
                  case LoadDataType.Forward: {
                    this._dataList = data.concat(this._dataList);
                    this._forwardMore = more !== null && more !== void 0 ? more : false;
                    adjustFlag = dataLengthChange > 0;
                  }
                }
                this._loading = false;
                success = true;
              } else {
                dataCount = this._dataList.length;
                timestamp = data.timestamp;
                lastDataTimestamp = formatValue(this._dataList[dataCount - 1], 'timestamp', 0);
                if (timestamp > lastDataTimestamp) {
                  this._dataList.push(data);
                  lastBarRightSideDiffBarCount = this._timeScaleStore.getLastBarRightSideDiffBarCount();
                  if (lastBarRightSideDiffBarCount < 0) {
                    this._timeScaleStore.setLastBarRightSideDiffBarCount(--lastBarRightSideDiffBarCount);
                  }
                  dataLengthChange = 1;
                  success = true;
                  adjustFlag = true;
                } else if (timestamp === lastDataTimestamp) {
                  this._dataList[dataCount - 1] = data;
                  success = true;
                  adjustFlag = true;
                }
              }
              if (!success) return [3 /* break */, 5];
              _b.label = 1;
            case 1:
              _b.trys.push([1, 4, , 5]);
              this._overlayStore.updatePointPosition(dataLengthChange, type);
              if (!adjustFlag) return [3 /* break */, 3];
              this._timeScaleStore.adjustVisibleRange();
              this._tooltipStore.recalculateCrosshair(true);
              return [4 /* yield */, this._indicatorStore.calcInstance()];
            case 2:
              _b.sent();
              this._chart.adjustPaneViewport(false, true, true, true);
              _b.label = 3;
            case 3:
              this._actionStore.execute(exports.ActionType.OnDataReady);
              return [3 /* break */, 5];
            case 4:
              _b.sent();
              return [3 /* break */, 5];
            case 5:
              return [2 /* return */];
          }
        });
      });
    };
    ChartStore.prototype.setLoadMoreCallback = function (callback) {
      this._loadMoreCallback = callback;
    };
    ChartStore.prototype.executeLoadMoreCallback = function (timestamp) {
      if (this._forwardMore && !this._loading && isValid(this._loadMoreCallback)) {
        this._loading = true;
        this._loadMoreCallback(timestamp);
      }
    };
    ChartStore.prototype.setLoadDataCallback = function (callback) {
      this._loadDataCallback = callback;
    };
    ChartStore.prototype.executeLoadDataCallback = function (params) {
      const _this = this;
      if (
        !this._loading &&
        isValid(this._loadDataCallback) &&
        ((this._forwardMore && params.type === LoadDataType.Forward) ||
          (this._backwardMore && params.type === LoadDataType.Backward))
      ) {
        const cb = function (data, more) {
          _this
            .addData(data, params.type, more)
            .then(function () {})
            .catch(function () {});
        };
        this._loading = true;
        this._loadDataCallback({ ...params, callback: cb });
      }
    };
    ChartStore.prototype.clear = function () {
      this._forwardMore = true;
      this._backwardMore = true;
      this._loading = true;
      this._dataList = [];
      this._visibleDataList = [];
      this._timeScaleStore.clear();
      this._tooltipStore.clear();
    };
    ChartStore.prototype.getTimeScaleStore = function () {
      return this._timeScaleStore;
    };
    ChartStore.prototype.getIndicatorStore = function () {
      return this._indicatorStore;
    };
    ChartStore.prototype.getOverlayStore = function () {
      return this._overlayStore;
    };
    ChartStore.prototype.getTooltipStore = function () {
      return this._tooltipStore;
    };
    ChartStore.prototype.getActionStore = function () {
      return this._actionStore;
    };
    ChartStore.prototype.getChart = function () {
      return this._chart;
    };
    return ChartStore;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const WidgetNameConstants = {
    MAIN: 'main',
    X_AXIS: 'xAxis',
    Y_AXIS: 'yAxis',
    SEPARATOR: 'separator'
  };
  const REAL_SEPARATOR_HEIGHT = 7;

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function isSupportedDevicePixelContentBox() {
    return __awaiter(this, void 0, void 0, function () {
      return __generator(this, function (_a) {
        switch (_a.label) {
          case 0:
            return [
              4 /* yield */,
              new Promise(function (resolve) {
                var ro = new ResizeObserver(function (entries) {
                  resolve(
                    entries.every(function (entry) {
                      return 'devicePixelContentBoxSize' in entry;
                    })
                  );
                  ro.disconnect();
                });
                ro.observe(document.body, { box: 'device-pixel-content-box' });
              }).catch(function () {
                return false;
              })
            ];
          case 1:
            return [2 /* return */, _a.sent()];
        }
      });
    });
  }
  const Canvas = /** @class */ (function () {
    function Canvas(style, listener) {
      const _this = this;
      this._supportedDevicePixelContentBox = false;
      this._width = 0;
      this._height = 0;
      this._pixelWidth = 0;
      this._pixelHeight = 0;
      this._nextPixelWidth = 0;
      this._nextPixelHeight = 0;
      this._requestAnimationId = DEFAULT_REQUEST_ID;
      this._mediaQueryListener = function () {
        const pixelRatio = getPixelRatio(_this._element);
        _this._nextPixelWidth = Math.round(_this._element.clientWidth * pixelRatio);
        _this._nextPixelHeight = Math.round(_this._element.clientHeight * pixelRatio);
        _this._resetPixelRatio();
      };
      this._listener = listener;
      this._element = createDom('canvas', style);
      this._ctx = this._element.getContext('2d', { willReadFrequently: true });
      isSupportedDevicePixelContentBox()
        .then(function (result) {
          _this._supportedDevicePixelContentBox = result;
          if (result) {
            _this._resizeObserver = new ResizeObserver(function (entries) {
              let _a;
              const entry = entries.find(function (entry) {
                return entry.target === _this._element;
              });
              const size =
                (_a = entry === null || entry === void 0 ? void 0 : entry.devicePixelContentBoxSize) === null ||
                _a === void 0
                  ? void 0
                  : _a[0];
              if (isValid(size)) {
                _this._nextPixelWidth = size.inlineSize;
                _this._nextPixelHeight = size.blockSize;
                if (_this._pixelWidth !== _this._nextPixelWidth || _this._pixelHeight !== _this._nextPixelHeight) {
                  _this._resetPixelRatio();
                }
              }
            });
            _this._resizeObserver.observe(_this._element, { box: 'device-pixel-content-box' });
          } else {
            _this._mediaQueryList = window.matchMedia('(resolution: '.concat(getPixelRatio(_this._element), 'dppx)'));
            _this._mediaQueryList.addListener(_this._mediaQueryListener);
          }
        })
        .catch(function (_) {
          return false;
        });
    }
    Canvas.prototype._resetPixelRatio = function () {
      const _this = this;
      this._executeListener(function () {
        const width = _this._element.clientWidth;
        const height = _this._element.clientHeight;
        const horizontalPixelRatio = _this._nextPixelWidth / width;
        const verticalPixelRatio = _this._nextPixelHeight / height;
        _this._width = width;
        _this._height = height;
        _this._pixelWidth = _this._nextPixelWidth;
        _this._pixelHeight = _this._nextPixelHeight;
        _this._element.width = _this._nextPixelWidth;
        _this._element.height = _this._nextPixelHeight;
        _this._ctx.scale(horizontalPixelRatio, verticalPixelRatio);
      });
    };
    Canvas.prototype._executeListener = function (fn) {
      const _this = this;
      if (this._requestAnimationId === DEFAULT_REQUEST_ID) {
        this._requestAnimationId = requestAnimationFrame(function () {
          _this._ctx.clearRect(0, 0, _this._width, _this._height);
          fn === null || fn === void 0 ? void 0 : fn();
          _this._listener();
          _this._requestAnimationId = DEFAULT_REQUEST_ID;
        });
      }
    };
    Canvas.prototype.update = function (w, h) {
      if (this._width !== w || this._height !== h) {
        this._element.style.width = ''.concat(w, 'px');
        this._element.style.height = ''.concat(h, 'px');
        if (!this._supportedDevicePixelContentBox) {
          const pixelRatio = getPixelRatio(this._element);
          this._nextPixelWidth = Math.round(w * pixelRatio);
          this._nextPixelHeight = Math.round(h * pixelRatio);
          this._resetPixelRatio();
        }
      } else {
        this._executeListener();
      }
    };
    Canvas.prototype.getElement = function () {
      return this._element;
    };
    Canvas.prototype.getContext = function () {
      return this._ctx;
    };
    Canvas.prototype.destroy = function () {
      let _a;
      let _b;
      (_a = this._resizeObserver) === null || _a === void 0 ? void 0 : _a.unobserve(this._element);
      (_b = this._mediaQueryList) === null || _b === void 0 ? void 0 : _b.removeListener(this._mediaQueryListener);
    };
    return Canvas;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function createDefaultBounding(bounding) {
    const defaultBounding = {
      width: 0,
      height: 0,
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    };
    if (isValid(bounding)) {
      merge(defaultBounding, bounding);
    }
    return defaultBounding;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const Widget = /** @class */ (function (_super) {
    __extends(Widget, _super);
    function Widget(rootContainer, pane) {
      const _this = _super.call(this) || this;
      _this._bounding = createDefaultBounding();
      _this._pane = pane;
      _this.init(rootContainer);
      return _this;
    }
    Widget.prototype.init = function (rootContainer) {
      this._rootContainer = rootContainer;
      this._container = this.createContainer();
      rootContainer.appendChild(this._container);
    };
    Widget.prototype.setBounding = function (bounding) {
      merge(this._bounding, bounding);
      return this;
    };
    Widget.prototype.getContainer = function () {
      return this._container;
    };
    Widget.prototype.getBounding = function () {
      return this._bounding;
    };
    Widget.prototype.getPane = function () {
      return this._pane;
    };
    Widget.prototype.update = function (level) {
      this.updateImp(
        this._container,
        this._bounding,
        level !== null && level !== void 0 ? level : 3 /* UpdateLevel.Drawer */
      );
    };
    Widget.prototype.destroy = function () {
      this._rootContainer.removeChild(this._container);
    };
    return Widget;
  })(Eventful);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const DrawWidget = /** @class */ (function (_super) {
    __extends(DrawWidget, _super);
    function DrawWidget() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    DrawWidget.prototype.init = function (rootContainer) {
      const _this = this;
      _super.prototype.init.call(this, rootContainer);
      this._mainCanvas = new Canvas(
        {
          position: 'absolute',
          top: '0',
          left: '0',
          zIndex: '2',
          boxSizing: 'border-box'
        },
        function () {
          _this.updateMain(_this._mainCanvas.getContext());
        }
      );
      this._overlayCanvas = new Canvas(
        {
          position: 'absolute',
          top: '0',
          left: '0',
          zIndex: '2',
          boxSizing: 'border-box'
        },
        function () {
          _this.updateOverlay(_this._overlayCanvas.getContext());
        }
      );
      const container = this.getContainer();
      container.appendChild(this._mainCanvas.getElement());
      container.appendChild(this._overlayCanvas.getElement());
    };
    DrawWidget.prototype.createContainer = function () {
      return createDom('div', {
        margin: '0',
        padding: '0',
        position: 'absolute',
        top: '0',
        overflow: 'hidden',
        boxSizing: 'border-box',
        zIndex: '1'
      });
    };
    DrawWidget.prototype.updateImp = function (container, bounding, level) {
      const width = bounding.width;
      const height = bounding.height;
      const left = bounding.left;
      container.style.left = ''.concat(left, 'px');
      let l = level;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (width !== w || height !== h) {
        container.style.width = ''.concat(width, 'px');
        container.style.height = ''.concat(height, 'px');
        l = 3 /* UpdateLevel.Drawer */;
      }
      switch (l) {
        case 0 /* UpdateLevel.Main */: {
          this._mainCanvas.update(width, height);
          break;
        }
        case 1 /* UpdateLevel.Overlay */: {
          this._overlayCanvas.update(width, height);
          break;
        }
        case 3 /* UpdateLevel.Drawer */:
        case 4 /* UpdateLevel.All */: {
          this._mainCanvas.update(width, height);
          this._overlayCanvas.update(width, height);
          break;
        }
      }
    };
    DrawWidget.prototype.destroy = function () {
      this._mainCanvas.destroy();
      this._overlayCanvas.destroy();
    };
    DrawWidget.prototype.getImage = function (includeOverlay) {
      const _a = this.getBounding();
      const width = _a.width;
      const height = _a.height;
      const canvas = createDom('canvas', {
        width: ''.concat(width, 'px'),
        height: ''.concat(height, 'px'),
        boxSizing: 'border-box'
      });
      const ctx = canvas.getContext('2d');
      const pixelRatio = getPixelRatio(canvas);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
      ctx.drawImage(this._mainCanvas.getElement(), 0, 0, width, height);
      if (includeOverlay) {
        ctx.drawImage(this._overlayCanvas.getElement(), 0, 0, width, height);
      }
      return canvas;
    };
    return DrawWidget;
  })(Widget);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function isTransparent(color) {
    return (
      color === 'transparent' ||
      color === 'none' ||
      /^[rR][gG][Bb][Aa]\(([\s]*(2[0-4][0-9]|25[0-5]|[01]?[0-9][0-9]?)[\s]*,){3}[\s]*0[\s]*\)$/.test(color) ||
      /^[hH][Ss][Ll][Aa]\(([\s]*(360｜3[0-5][0-9]|[012]?[0-9][0-9]?)[\s]*,)([\s]*((100|[0-9][0-9]?)%|0)[\s]*,){2}([\s]*0[\s]*)\)$/.test(
        color
      )
    );
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function checkCoordinateOnCircle(coordinate, attrs) {
    let circles = [];
    circles = circles.concat(attrs);
    for (let i = 0; i < circles.length; i++) {
      const _a = circles[i];
      const x = _a.x;
      const y = _a.y;
      const r = _a.r;
      const difX = coordinate.x - x;
      const difY = coordinate.y - y;
      if (!(difX * difX + difY * difY > r * r)) {
        return true;
      }
    }
    return false;
  }
  function drawCircle(ctx, attrs, styles) {
    let circles = [];
    circles = circles.concat(attrs);
    const _a = styles.style;
    const style = _a === void 0 ? exports.PolygonType.Fill : _a;
    const _b = styles.color;
    const color = _b === void 0 ? 'currentColor' : _b;
    const _c = styles.borderSize;
    const borderSize = _c === void 0 ? 1 : _c;
    const _d = styles.borderColor;
    const borderColor = _d === void 0 ? 'currentColor' : _d;
    const _e = styles.borderStyle;
    const borderStyle = _e === void 0 ? exports.LineType.Solid : _e;
    const _f = styles.borderDashedValue;
    const borderDashedValue = _f === void 0 ? [2, 2] : _f;
    const solid =
      (style === exports.PolygonType.Fill || styles.style === exports.PolygonType.StrokeFill) &&
      (!isString(color) || !isTransparent(color));
    if (solid) {
      ctx.fillStyle = color;
      circles.forEach(function (_a) {
        const x = _a.x;
        const y = _a.y;
        const r = _a.r;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      });
    }
    if (
      (style === exports.PolygonType.Stroke || styles.style === exports.PolygonType.StrokeFill) &&
      borderSize > 0 &&
      !isTransparent(borderColor)
    ) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderSize;
      if (borderStyle === exports.LineType.Dashed) {
        ctx.setLineDash(borderDashedValue);
      } else {
        ctx.setLineDash([]);
      }
      circles.forEach(function (_a) {
        const x = _a.x;
        const y = _a.y;
        const r = _a.r;
        if (!solid || r > borderSize) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.closePath();
          ctx.stroke();
        }
      });
    }
  }
  const circle = {
    name: 'circle',
    checkEventOn: checkCoordinateOnCircle,
    draw(ctx, attrs, styles) {
      drawCircle(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function checkCoordinateOnPolygon(coordinate, attrs) {
    let polygons = [];
    polygons = polygons.concat(attrs);
    for (let i = 0; i < polygons.length; i++) {
      let on = false;
      const coordinates = polygons[i].coordinates;
      for (let i_1 = 0, j = coordinates.length - 1; i_1 < coordinates.length; j = i_1++) {
        if (
          coordinates[i_1].y > coordinate.y !== coordinates[j].y > coordinate.y &&
          coordinate.x <
            ((coordinates[j].x - coordinates[i_1].x) * (coordinate.y - coordinates[i_1].y)) /
              (coordinates[j].y - coordinates[i_1].y) +
              coordinates[i_1].x
        ) {
          on = !on;
        }
      }
      if (on) {
        return true;
      }
    }
    return false;
  }
  function drawPolygon(ctx, attrs, styles) {
    let polygons = [];
    polygons = polygons.concat(attrs);
    const _a = styles.style;
    const style = _a === void 0 ? exports.PolygonType.Fill : _a;
    const _b = styles.color;
    const color = _b === void 0 ? 'currentColor' : _b;
    const _c = styles.borderSize;
    const borderSize = _c === void 0 ? 1 : _c;
    const _d = styles.borderColor;
    const borderColor = _d === void 0 ? 'currentColor' : _d;
    const _e = styles.borderStyle;
    const borderStyle = _e === void 0 ? exports.LineType.Solid : _e;
    const _f = styles.borderDashedValue;
    const borderDashedValue = _f === void 0 ? [2, 2] : _f;
    if (
      (style === exports.PolygonType.Fill || styles.style === exports.PolygonType.StrokeFill) &&
      (!isString(color) || !isTransparent(color))
    ) {
      ctx.fillStyle = color;
      polygons.forEach(function (_a) {
        const coordinates = _a.coordinates;
        ctx.beginPath();
        ctx.moveTo(coordinates[0].x, coordinates[0].y);
        for (let i = 1; i < coordinates.length; i++) {
          ctx.lineTo(coordinates[i].x, coordinates[i].y);
        }
        ctx.closePath();
        ctx.fill();
      });
    }
    if (
      (style === exports.PolygonType.Stroke || styles.style === exports.PolygonType.StrokeFill) &&
      borderSize > 0 &&
      !isTransparent(borderColor)
    ) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderSize;
      if (borderStyle === exports.LineType.Dashed) {
        ctx.setLineDash(borderDashedValue);
      } else {
        ctx.setLineDash([]);
      }
      polygons.forEach(function (_a) {
        const coordinates = _a.coordinates;
        ctx.beginPath();
        ctx.moveTo(coordinates[0].x, coordinates[0].y);
        for (let i = 1; i < coordinates.length; i++) {
          ctx.lineTo(coordinates[i].x, coordinates[i].y);
        }
        ctx.closePath();
        ctx.stroke();
      });
    }
  }
  const polygon = {
    name: 'polygon',
    checkEventOn: checkCoordinateOnPolygon,
    draw(ctx, attrs, styles) {
      drawPolygon(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function checkCoordinateOnRect(coordinate, attrs) {
    let rects = [];
    rects = rects.concat(attrs);
    for (let i = 0; i < rects.length; i++) {
      const rect_1 = rects[i];
      let x = rect_1.x;
      let width = rect_1.width;
      if (width < DEVIATION * 2) {
        x -= DEVIATION;
        width = DEVIATION * 2;
      }
      let y = rect_1.y;
      let height = rect_1.height;
      if (height < DEVIATION * 2) {
        y -= DEVIATION;
        height = DEVIATION * 2;
      }
      if (coordinate.x >= x && coordinate.x <= x + width && coordinate.y >= y && coordinate.y <= y + height) {
        return true;
      }
    }
    return false;
  }
  function drawRect(ctx, attrs, styles) {
    let _a;
    let rects = [];
    rects = rects.concat(attrs);
    const _b = styles.style;
    const style = _b === void 0 ? exports.PolygonType.Fill : _b;
    const _c = styles.color;
    const color = _c === void 0 ? 'transparent' : _c;
    const _d = styles.borderSize;
    const borderSize = _d === void 0 ? 1 : _d;
    const _e = styles.borderColor;
    const borderColor = _e === void 0 ? 'transparent' : _e;
    const _f = styles.borderStyle;
    const borderStyle = _f === void 0 ? exports.LineType.Solid : _f;
    const _g = styles.borderRadius;
    const r = _g === void 0 ? 0 : _g;
    const _h = styles.borderDashedValue;
    const borderDashedValue = _h === void 0 ? [2, 2] : _h;
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const draw = (_a = ctx.roundRect) !== null && _a !== void 0 ? _a : ctx.rect;
    const solid =
      (style === exports.PolygonType.Fill || styles.style === exports.PolygonType.StrokeFill) &&
      (!isString(color) || !isTransparent(color));
    if (solid) {
      ctx.fillStyle = color;
      rects.forEach(function (_a) {
        const x = _a.x;
        const y = _a.y;
        const w = _a.width;
        const h = _a.height;
        ctx.beginPath();
        draw.call(ctx, x, y, w, h, r);
        ctx.closePath();
        ctx.fill();
      });
    }
    if (
      (style === exports.PolygonType.Stroke || styles.style === exports.PolygonType.StrokeFill) &&
      borderSize > 0 &&
      !isTransparent(borderColor)
    ) {
      ctx.strokeStyle = borderColor;
      ctx.fillStyle = borderColor;
      ctx.lineWidth = borderSize;
      if (borderStyle === exports.LineType.Dashed) {
        ctx.setLineDash(borderDashedValue);
      } else {
        ctx.setLineDash([]);
      }
      const correction_1 = borderSize % 2 === 1 ? 0.5 : 0;
      const doubleCorrection_1 = Math.round(correction_1 * 2);
      rects.forEach(function (_a) {
        const x = _a.x;
        const y = _a.y;
        const w = _a.width;
        const h = _a.height;
        if (w > borderSize * 2 && h > borderSize * 2) {
          ctx.beginPath();
          draw.call(ctx, x + correction_1, y + correction_1, w - doubleCorrection_1, h - doubleCorrection_1, r);
          ctx.closePath();
          ctx.stroke();
        } else if (!solid) {
          ctx.fillRect(x, y, w, h);
        }
      });
    }
  }
  const rect = {
    name: 'rect',
    checkEventOn: checkCoordinateOnRect,
    draw(ctx, attrs, styles) {
      drawRect(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function getTextRect(attrs, styles) {
    const _a = styles.size;
    const size = _a === void 0 ? 12 : _a;
    const _b = styles.paddingLeft;
    const paddingLeft = _b === void 0 ? 0 : _b;
    const _c = styles.paddingTop;
    const paddingTop = _c === void 0 ? 0 : _c;
    const _d = styles.paddingRight;
    const paddingRight = _d === void 0 ? 0 : _d;
    const _e = styles.paddingBottom;
    const paddingBottom = _e === void 0 ? 0 : _e;
    const _f = styles.weight;
    const weight = _f === void 0 ? 'normal' : _f;
    const family = styles.family;
    const x = attrs.x;
    const y = attrs.y;
    const text = attrs.text;
    const _g = attrs.align;
    const align = _g === void 0 ? 'left' : _g;
    const _h = attrs.baseline;
    const baseline = _h === void 0 ? 'top' : _h;
    const w = attrs.width;
    const h = attrs.height;
    const width =
      w !== null && w !== void 0 ? w : paddingLeft + calcTextWidth(text, size, weight, family) + paddingRight;
    const height = h !== null && h !== void 0 ? h : paddingTop + size + paddingBottom;
    let startX;
    switch (align) {
      case 'left':
      case 'start': {
        startX = x;
        break;
      }
      case 'right':
      case 'end': {
        startX = x - width;
        break;
      }
      default: {
        startX = x - width / 2;
        break;
      }
    }
    let startY;
    switch (baseline) {
      case 'top':
      case 'hanging': {
        startY = y;
        break;
      }
      case 'bottom':
      case 'ideographic':
      case 'alphabetic': {
        startY = y - height;
        break;
      }
      default: {
        startY = y - height / 2;
        break;
      }
    }
    return { x: startX, y: startY, width, height };
  }
  function checkCoordinateOnText(coordinate, attrs, styles) {
    let texts = [];
    texts = texts.concat(attrs);
    for (let i = 0; i < texts.length; i++) {
      const _a = getTextRect(texts[i], styles);
      const x = _a.x;
      const y = _a.y;
      const width = _a.width;
      const height = _a.height;
      if (coordinate.x >= x && coordinate.x <= x + width && coordinate.y >= y && coordinate.y <= y + height) {
        return true;
      }
    }
    return false;
  }
  function drawText(ctx, attrs, styles) {
    let texts = [];
    texts = texts.concat(attrs);
    const _a = styles.color;
    const color = _a === void 0 ? 'currentColor' : _a;
    const _b = styles.size;
    const size = _b === void 0 ? 12 : _b;
    const family = styles.family;
    const weight = styles.weight;
    const _c = styles.paddingLeft;
    const paddingLeft = _c === void 0 ? 0 : _c;
    const _d = styles.paddingTop;
    const paddingTop = _d === void 0 ? 0 : _d;
    const _e = styles.paddingRight;
    const paddingRight = _e === void 0 ? 0 : _e;
    const rects = texts.map(function (text) {
      return getTextRect(text, styles);
    });
    drawRect(ctx, rects, { ...styles, color: styles.backgroundColor });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = createFont(size, weight, family);
    ctx.fillStyle = color;
    texts.forEach(function (text, index) {
      const rect = rects[index];
      ctx.fillText(text.text, rect.x + paddingLeft, rect.y + paddingTop, rect.width - paddingLeft - paddingRight);
    });
  }
  const text = {
    name: 'text',
    checkEventOn: checkCoordinateOnText,
    draw(ctx, attrs, styles) {
      drawText(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  /**
   * @deprecated
   * Starting from v10, it will be deleted
   */
  const rectText = text;
  /**
   * @deprecated
   * Starting from v10, it will be deleted
   */
  const drawRectText = drawText;

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function getDistance(coordinate1, coordinate2) {
    const xDif = coordinate1.x - coordinate2.x;
    const yDif = coordinate1.y - coordinate2.y;
    return Math.sqrt(xDif * xDif + yDif * yDif);
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function checkCoordinateOnArc(coordinate, attrs) {
    let arcs = [];
    arcs = arcs.concat(attrs);
    for (let i = 0; i < arcs.length; i++) {
      const arc_1 = arcs[i];
      if (Math.abs(getDistance(coordinate, arc_1) - arc_1.r) < DEVIATION) {
        const r = arc_1.r;
        const startAngle = arc_1.startAngle;
        const endAngle = arc_1.endAngle;
        const startCoordinateX = r * Math.cos(startAngle) + arc_1.x;
        const startCoordinateY = r * Math.sin(startAngle) + arc_1.y;
        const endCoordinateX = r * Math.cos(endAngle) + arc_1.x;
        const endCoordinateY = r * Math.sin(endAngle) + arc_1.y;
        if (
          coordinate.x <= Math.max(startCoordinateX, endCoordinateX) + DEVIATION &&
          coordinate.x >= Math.min(startCoordinateX, endCoordinateX) - DEVIATION &&
          coordinate.y <= Math.max(startCoordinateY, endCoordinateY) + DEVIATION &&
          coordinate.y >= Math.min(startCoordinateY, endCoordinateY) - DEVIATION
        ) {
          return true;
        }
      }
    }
    return false;
  }
  function drawArc(ctx, attrs, styles) {
    let arcs = [];
    arcs = arcs.concat(attrs);
    const _a = styles.style;
    const style = _a === void 0 ? exports.LineType.Solid : _a;
    const _b = styles.size;
    const size = _b === void 0 ? 1 : _b;
    const _c = styles.color;
    const color = _c === void 0 ? 'currentColor' : _c;
    const _d = styles.dashedValue;
    const dashedValue = _d === void 0 ? [2, 2] : _d;
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    if (style === exports.LineType.Dashed) {
      ctx.setLineDash(dashedValue);
    } else {
      ctx.setLineDash([]);
    }
    arcs.forEach(function (_a) {
      const x = _a.x;
      const y = _a.y;
      const r = _a.r;
      const startAngle = _a.startAngle;
      const endAngle = _a.endAngle;
      ctx.beginPath();
      ctx.arc(x, y, r, startAngle, endAngle);
      ctx.stroke();
      ctx.closePath();
    });
  }
  const arc = {
    name: 'arc',
    checkEventOn: checkCoordinateOnArc,
    draw(ctx, attrs, styles) {
      drawArc(ctx, attrs, styles);
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const figures = {};
  const extensions = [circle, line, polygon, rect, text, rectText, arc];
  extensions.forEach(function (figure) {
    figures[figure.name] = FigureImp.extend(figure);
  });
  function getSupportedFigures() {
    return Object.keys(figures);
  }
  function registerFigure(figure) {
    figures[figure.name] = FigureImp.extend(figure);
  }
  function getInnerFigureClass(name) {
    let _a;
    return (_a = figures[name]) !== null && _a !== void 0 ? _a : null;
  }
  function getFigureClass(name) {
    let _a;
    return (_a = figures[name]) !== null && _a !== void 0 ? _a : null;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const View = /** @class */ (function (_super) {
    __extends(View, _super);
    function View(widget) {
      const _this = _super.call(this) || this;
      _this._widget = widget;
      return _this;
    }
    View.prototype.getWidget = function () {
      return this._widget;
    };
    View.prototype.createFigure = function (figure, eventHandler) {
      const FigureClazz = getInnerFigureClass(figure.name);
      if (FigureClazz !== null) {
        const instance = new FigureClazz(figure);
        if (isValid(eventHandler)) {
          for (const key in eventHandler) {
            // eslint-disable-next-line no-prototype-builtins
            if (eventHandler.hasOwnProperty(key)) {
              // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
              instance.registerEvent(key, eventHandler[key]);
            }
          }
          this.addChild(instance);
        }
        return instance;
      }
      return null;
    };
    View.prototype.draw = function (ctx) {
      this.clear();
      this.drawImp(ctx);
    };
    return View;
  })(Eventful);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const GridView = /** @class */ (function (_super) {
    __extends(GridView, _super);
    function GridView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    GridView.prototype.drawImp = function (ctx) {
      let _a;
      let _b;
      const widget = this.getWidget();
      const pane = this.getWidget().getPane();
      const chart = pane.getChart();
      const bounding = widget.getBounding();
      const gridStyles = chart.getStyles().grid;
      const show = gridStyles.show;
      if (show) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        const horizontalStyles = gridStyles.horizontal;
        const horizontalShow = horizontalStyles.show;
        if (horizontalShow) {
          const yAxis = pane.getAxisComponent();
          var attrs = yAxis.getTicks().map(function (tick) {
            return {
              coordinates: [
                { x: 0, y: tick.coord },
                { x: bounding.width, y: tick.coord }
              ]
            };
          });
          (_a = this.createFigure({
            name: 'line',
            attrs,
            styles: horizontalStyles
          })) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
        }
        const verticalStyles = gridStyles.vertical;
        const verticalShow = verticalStyles.show;
        if (verticalShow) {
          const xAxis = chart.getXAxisPane().getAxisComponent();
          var attrs = xAxis.getTicks().map(function (tick) {
            return {
              coordinates: [
                { x: tick.coord, y: 0 },
                { x: tick.coord, y: bounding.height }
              ]
            };
          });
          (_b = this.createFigure({
            name: 'line',
            attrs,
            styles: verticalStyles
          })) === null || _b === void 0
            ? void 0
            : _b.draw(ctx);
        }
        ctx.restore();
      }
    };
    return GridView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const ChildrenView = /** @class */ (function (_super) {
    __extends(ChildrenView, _super);
    function ChildrenView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    ChildrenView.prototype.eachChildren = function (childCallback) {
      const pane = this.getWidget().getPane();
      const chartStore = pane.getChart().getChartStore();
      const visibleDataList = chartStore.getVisibleDataList();
      const barSpace = chartStore.getTimeScaleStore().getBarSpace();
      visibleDataList.forEach(function (data, index) {
        childCallback(data, barSpace, index);
      });
    };
    return ChildrenView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleBarView = /** @class */ (function (_super) {
    __extends(CandleBarView, _super);
    function CandleBarView() {
      const _this = (_super !== null && _super.apply(this, arguments)) || this;
      _this._boundCandleBarClickEvent = function (data) {
        return function () {
          _this
            .getWidget()
            .getPane()
            .getChart()
            .getChartStore()
            .getActionStore()
            .execute(exports.ActionType.OnCandleBarClick, data);
          return false;
        };
      };
      return _this;
    }
    CandleBarView.prototype.drawImp = function (ctx) {
      const _this = this;
      const pane = this.getWidget().getPane();
      const isMain = pane.getId() === PaneIdConstants.CANDLE;
      const chartStore = pane.getChart().getChartStore();
      const candleBarOptions = this.getCandleBarOptions(chartStore);
      if (candleBarOptions !== null) {
        let ohlcSize_1 = 0;
        let halfOhlcSize_1 = 0;
        if (candleBarOptions.type === exports.CandleType.Ohlc) {
          const gapBar = chartStore.getTimeScaleStore().getBarSpace().gapBar;
          ohlcSize_1 = Math.min(Math.max(Math.round(gapBar * 0.2), 1), 8);
          if (ohlcSize_1 > 2 && ohlcSize_1 % 2 === 1) {
            ohlcSize_1--;
          }
          halfOhlcSize_1 = Math.floor(halfOhlcSize_1 / 2);
        }
        const yAxis_1 = pane.getAxisComponent();
        this.eachChildren(function (data, barSpace) {
          const kLineData = data.data;
          const x = data.x;
          if (isValid(kLineData)) {
            const open_1 = kLineData.open;
            const high = kLineData.high;
            const low = kLineData.low;
            const close_1 = kLineData.close;
            const type = candleBarOptions.type;
            const styles = candleBarOptions.styles;
            const colors = [];
            if (close_1 > open_1) {
              colors[0] = styles.upColor;
              colors[1] = styles.upBorderColor;
              colors[2] = styles.upWickColor;
            } else if (close_1 < open_1) {
              colors[0] = styles.downColor;
              colors[1] = styles.downBorderColor;
              colors[2] = styles.downWickColor;
            } else {
              colors[0] = styles.noChangeColor;
              colors[1] = styles.noChangeBorderColor;
              colors[2] = styles.noChangeWickColor;
            }
            const openY = yAxis_1.convertToPixel(open_1);
            const closeY = yAxis_1.convertToPixel(close_1);
            const priceY = [openY, closeY, yAxis_1.convertToPixel(high), yAxis_1.convertToPixel(low)];
            priceY.sort(function (a, b) {
              return a - b;
            });
            let rects = [];
            switch (type) {
              case exports.CandleType.CandleSolid: {
                rects = _this._createSolidBar(x, priceY, barSpace, colors);
                break;
              }
              case exports.CandleType.CandleStroke: {
                rects = _this._createStrokeBar(x, priceY, barSpace, colors);
                break;
              }
              case exports.CandleType.CandleUpStroke: {
                if (close_1 > open_1) {
                  rects = _this._createStrokeBar(x, priceY, barSpace, colors);
                } else {
                  rects = _this._createSolidBar(x, priceY, barSpace, colors);
                }
                break;
              }
              case exports.CandleType.CandleDownStroke: {
                if (open_1 > close_1) {
                  rects = _this._createStrokeBar(x, priceY, barSpace, colors);
                } else {
                  rects = _this._createSolidBar(x, priceY, barSpace, colors);
                }
                break;
              }
              case exports.CandleType.Ohlc: {
                rects = [
                  {
                    name: 'rect',
                    attrs: [
                      {
                        x: x - halfOhlcSize_1,
                        y: priceY[0],
                        width: ohlcSize_1,
                        height: priceY[3] - priceY[0]
                      },
                      {
                        x: x - barSpace.halfGapBar,
                        y: openY + ohlcSize_1 > priceY[3] ? priceY[3] - ohlcSize_1 : openY,
                        width: barSpace.halfGapBar,
                        height: ohlcSize_1
                      },
                      {
                        x: x + halfOhlcSize_1,
                        y: closeY + ohlcSize_1 > priceY[3] ? priceY[3] - ohlcSize_1 : closeY,
                        width: barSpace.halfGapBar - halfOhlcSize_1,
                        height: ohlcSize_1
                      }
                    ],
                    styles: { color: colors[0] }
                  }
                ];
                break;
              }
            }
            rects.forEach(function (rect) {
              let _a;
              let handler;
              if (isMain) {
                handler = {
                  mouseClickEvent: _this._boundCandleBarClickEvent(data)
                };
              }
              (_a = _this.createFigure(rect, handler)) === null || _a === void 0 ? void 0 : _a.draw(ctx);
            });
          }
        });
      }
    };
    CandleBarView.prototype.getCandleBarOptions = function (chartStore) {
      const candleStyles = chartStore.getStyles().candle;
      return {
        type: candleStyles.type,
        styles: candleStyles.bar
      };
    };
    CandleBarView.prototype._createSolidBar = function (x, priceY, barSpace, colors) {
      return [
        {
          name: 'rect',
          attrs: {
            x,
            y: priceY[0],
            width: 1,
            height: priceY[3] - priceY[0]
          },
          styles: { color: colors[2] }
        },
        {
          name: 'rect',
          attrs: {
            x: x - barSpace.halfGapBar,
            y: priceY[1],
            width: barSpace.gapBar,
            height: Math.max(1, priceY[2] - priceY[1])
          },
          styles: {
            style: exports.PolygonType.StrokeFill,
            color: colors[0],
            borderColor: colors[1]
          }
        }
      ];
    };
    CandleBarView.prototype._createStrokeBar = function (x, priceY, barSpace, colors) {
      return [
        {
          name: 'rect',
          attrs: [
            {
              x,
              y: priceY[0],
              width: 1,
              height: priceY[1] - priceY[0]
            },
            {
              x,
              y: priceY[2],
              width: 1,
              height: priceY[3] - priceY[2]
            }
          ],
          styles: { color: colors[2] }
        },
        {
          name: 'rect',
          attrs: {
            x: x - barSpace.halfGapBar,
            y: priceY[1],
            width: barSpace.gapBar,
            height: Math.max(1, priceY[2] - priceY[1])
          },
          styles: {
            style: exports.PolygonType.Stroke,
            borderColor: colors[1]
          }
        }
      ];
    };
    return CandleBarView;
  })(ChildrenView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorView = /** @class */ (function (_super) {
    __extends(IndicatorView, _super);
    function IndicatorView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    IndicatorView.prototype.getCandleBarOptions = function (chartStore) {
      let _a;
      let e_1;
      const pane = this.getWidget().getPane();
      const yAxis = pane.getAxisComponent();
      if (!yAxis.isInCandle()) {
        const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
        try {
          for (
            var indicators_1 = __values(indicators), indicators_1_1 = indicators_1.next();
            !indicators_1_1.done;
            indicators_1_1 = indicators_1.next()
          ) {
            const indicator = indicators_1_1.value;
            if (indicator.shouldOhlc && indicator.visible) {
              const indicatorStyles = indicator.styles;
              const defaultStyles = chartStore.getStyles().indicator;
              const upColor = formatValue(indicatorStyles, 'ohlc.upColor', defaultStyles.ohlc.upColor);
              const downColor = formatValue(indicatorStyles, 'ohlc.downColor', defaultStyles.ohlc.downColor);
              const noChangeColor = formatValue(
                indicatorStyles,
                'ohlc.noChangeColor',
                defaultStyles.ohlc.noChangeColor
              );
              return {
                type: exports.CandleType.Ohlc,
                styles: {
                  upColor,
                  downColor,
                  noChangeColor,
                  upBorderColor: upColor,
                  downBorderColor: downColor,
                  noChangeBorderColor: noChangeColor,
                  upWickColor: upColor,
                  downWickColor: downColor,
                  noChangeWickColor: noChangeColor
                }
              };
            }
          }
        } catch (e_1_1) {
          e_1 = { error: e_1_1 };
        } finally {
          try {
            if (indicators_1_1 && !indicators_1_1.done && (_a = indicators_1.return)) _a.call(indicators_1);
          } finally {
            if (e_1) throw e_1.error;
          }
        }
      }
      return null;
    };
    IndicatorView.prototype.drawImp = function (ctx) {
      const _this = this;
      _super.prototype.drawImp.call(this, ctx);
      const widget = this.getWidget();
      const pane = widget.getPane();
      const chart = pane.getChart();
      const bounding = widget.getBounding();
      const xAxis = chart.getXAxisPane().getAxisComponent();
      const yAxis = pane.getAxisComponent();
      const chartStore = chart.getChartStore();
      const dataList = chartStore.getDataList();
      const timeScaleStore = chartStore.getTimeScaleStore();
      const visibleRange = timeScaleStore.getVisibleRange();
      const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
      const defaultStyles = chartStore.getStyles().indicator;
      ctx.save();
      indicators.forEach(function (indicator) {
        let _a;
        if (indicator.visible) {
          if (indicator.zLevel < 0) {
            ctx.globalCompositeOperation = 'destination-over';
          } else {
            ctx.globalCompositeOperation = 'source-over';
          }
          let isCover = false;
          if (indicator.draw !== null) {
            ctx.save();
            isCover =
              (_a = indicator.draw({
                ctx,
                kLineDataList: dataList,
                indicator,
                visibleRange,
                bounding,
                barSpace: timeScaleStore.getBarSpace(),
                defaultStyles,
                xAxis,
                yAxis
              })) !== null && _a !== void 0
                ? _a
                : false;
            ctx.restore();
          }
          if (!isCover) {
            const result_1 = indicator.result;
            const lines_1 = [];
            _this.eachChildren(function (data, barSpace) {
              let _a;
              let _b;
              let _c;
              const halfGapBar = barSpace.halfGapBar;
              const dataIndex = data.dataIndex;
              const x = data.x;
              const prevX = xAxis.convertToPixel(dataIndex - 1);
              const nextX = xAxis.convertToPixel(dataIndex + 1);
              const prevData = (_a = result_1[dataIndex - 1]) !== null && _a !== void 0 ? _a : null;
              const currentData = (_b = result_1[dataIndex]) !== null && _b !== void 0 ? _b : null;
              const nextData = (_c = result_1[dataIndex + 1]) !== null && _c !== void 0 ? _c : null;
              const prevCoordinate = { x: prevX };
              const currentCoordinate = { x };
              const nextCoordinate = { x: nextX };
              indicator.figures.forEach(function (_a) {
                const key = _a.key;
                const prevValue = prevData === null || prevData === void 0 ? void 0 : prevData[key];
                if (isNumber(prevValue)) {
                  prevCoordinate[key] = yAxis.convertToPixel(prevValue);
                }
                const currentValue = currentData === null || currentData === void 0 ? void 0 : currentData[key];
                if (isNumber(currentValue)) {
                  currentCoordinate[key] = yAxis.convertToPixel(currentValue);
                }
                const nextValue = nextData === null || nextData === void 0 ? void 0 : nextData[key];
                if (isNumber(nextValue)) {
                  nextCoordinate[key] = yAxis.convertToPixel(nextValue);
                }
              });
              eachFigures(dataList, indicator, dataIndex, defaultStyles, function (figure, figureStyles, figureIndex) {
                let _a;
                let _b;
                let _c;
                if (isValid(currentData === null || currentData === void 0 ? void 0 : currentData[figure.key])) {
                  const valueY = currentCoordinate[figure.key];
                  let attrs =
                    (_a = figure.attrs) === null || _a === void 0
                      ? void 0
                      : _a.call(figure, {
                          data: { prev: prevData, current: currentData, next: nextData },
                          coordinate: { prev: prevCoordinate, current: currentCoordinate, next: nextCoordinate },
                          bounding,
                          barSpace,
                          xAxis,
                          yAxis
                        });
                  if (!isValid(attrs)) {
                    switch (figure.type) {
                      case 'circle': {
                        attrs = { x, y: valueY, r: Math.max(1, halfGapBar) };
                        break;
                      }
                      case 'rect':
                      case 'bar': {
                        const baseValue =
                          (_b = figure.baseValue) !== null && _b !== void 0 ? _b : yAxis.getRange().from;
                        const baseValueY = yAxis.convertToPixel(baseValue);
                        let height = Math.abs(baseValueY - valueY);
                        if (
                          baseValue !==
                          (currentData === null || currentData === void 0 ? void 0 : currentData[figure.key])
                        ) {
                          height = Math.max(1, height);
                        }
                        let y = void 0;
                        if (valueY > baseValueY) {
                          y = baseValueY;
                        } else {
                          y = valueY;
                        }
                        attrs = {
                          x: x - halfGapBar,
                          y,
                          width: Math.max(1, halfGapBar * 2),
                          height
                        };
                        break;
                      }
                      case 'line': {
                        if (!isValid(lines_1[figureIndex])) {
                          lines_1[figureIndex] = [];
                        }
                        if (isNumber(currentCoordinate[figure.key]) && isNumber(nextCoordinate[figure.key])) {
                          lines_1[figureIndex].push({
                            coordinates: [
                              { x: currentCoordinate.x, y: currentCoordinate[figure.key] },
                              { x: nextCoordinate.x, y: nextCoordinate[figure.key] }
                            ],
                            styles: figureStyles
                          });
                        }
                        break;
                      }
                    }
                  }
                  const type = figure.type;
                  if (isValid(attrs) && type !== 'line') {
                    (_c = _this.createFigure({
                      name: type === 'bar' ? 'rect' : type,
                      attrs,
                      styles: figureStyles
                    })) === null || _c === void 0
                      ? void 0
                      : _c.draw(ctx);
                  }
                }
              });
            });
            // merge line and render
            lines_1.forEach(function (items) {
              if (items.length > 1) {
                const mergeLines = [
                  {
                    coordinates: [items[0].coordinates[0], items[0].coordinates[1]],
                    styles: items[0].styles
                  }
                ];
                for (let i = 1; i < items.length; i++) {
                  const lastMergeLine = mergeLines[mergeLines.length - 1];
                  const current = items[i];
                  const lastMergeLineLastCoordinate = lastMergeLine.coordinates[lastMergeLine.coordinates.length - 1];
                  if (
                    lastMergeLineLastCoordinate.x === current.coordinates[0].x &&
                    lastMergeLineLastCoordinate.y === current.coordinates[0].y &&
                    lastMergeLine.styles.style === current.styles.style &&
                    lastMergeLine.styles.color === current.styles.color &&
                    lastMergeLine.styles.size === current.styles.size &&
                    lastMergeLine.styles.smooth === current.styles.smooth &&
                    lastMergeLine.styles.dashedValue[0] === current.styles.dashedValue[0] &&
                    lastMergeLine.styles.dashedValue[1] === current.styles.dashedValue[1]
                  ) {
                    lastMergeLine.coordinates.push(current.coordinates[1]);
                  } else {
                    mergeLines.push({
                      coordinates: [current.coordinates[0], current.coordinates[1]],
                      styles: current.styles
                    });
                  }
                }
                mergeLines.forEach(function (_a) {
                  let _b;
                  const coordinates = _a.coordinates;
                  const styles = _a.styles;
                  (_b = _this.createFigure({
                    name: 'line',
                    attrs: { coordinates },
                    styles
                  })) === null || _b === void 0
                    ? void 0
                    : _b.draw(ctx);
                });
              }
            });
          }
        }
      });
      ctx.restore();
    };
    return IndicatorView;
  })(CandleBarView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CrosshairLineView = /** @class */ (function (_super) {
    __extends(CrosshairLineView, _super);
    function CrosshairLineView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CrosshairLineView.prototype.drawImp = function (ctx) {
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const chartStore = widget.getPane().getChart().getChartStore();
      const crosshair = chartStore.getTooltipStore().getCrosshair();
      const styles = chartStore.getStyles().crosshair;
      if (isString(crosshair.paneId) && styles.show) {
        if (crosshair.paneId === pane.getId()) {
          const y = crosshair.y;
          this._drawLine(
            ctx,
            [
              { x: 0, y },
              { x: bounding.width, y }
            ],
            styles.horizontal
          );
        }
        const x = crosshair.realX;
        this._drawLine(
          ctx,
          [
            { x, y: 0 },
            { x, y: bounding.height }
          ],
          styles.vertical
        );
      }
    };
    CrosshairLineView.prototype._drawLine = function (ctx, coordinates, styles) {
      let _a;
      if (styles.show) {
        const lineStyles = styles.line;
        if (lineStyles.show) {
          (_a = this.createFigure({
            name: 'line',
            attrs: { coordinates },
            styles: lineStyles
          })) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
        }
      }
    };
    return CrosshairLineView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorTooltipView = /** @class */ (function (_super) {
    __extends(IndicatorTooltipView, _super);
    function IndicatorTooltipView() {
      const _this = (_super !== null && _super.apply(this, arguments)) || this;
      _this._boundIconClickEvent = function (currentIcon) {
        return function () {
          const pane = _this.getWidget().getPane();
          pane
            .getChart()
            .getChartStore()
            .getActionStore()
            .execute(exports.ActionType.OnTooltipIconClick, { ...currentIcon });
          return true;
        };
      };
      _this._boundIconMouseMoveEvent = function (currentIconInfo) {
        return function () {
          const pane = _this.getWidget().getPane();
          const tooltipStore = pane.getChart().getChartStore().getTooltipStore();
          tooltipStore.setActiveIcon({ ...currentIconInfo });
          return true;
        };
      };
      return _this;
    }
    IndicatorTooltipView.prototype.drawImp = function (ctx) {
      const widget = this.getWidget();
      const pane = widget.getPane();
      const chartStore = pane.getChart().getChartStore();
      const crosshair = chartStore.getTooltipStore().getCrosshair();
      if (isValid(crosshair.kLineData)) {
        const bounding = widget.getBounding();
        const customApi = chartStore.getCustomApi();
        const thousandsSeparator = chartStore.getThousandsSeparator();
        const decimalFoldThreshold = chartStore.getDecimalFoldThreshold();
        const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
        const activeIcon = chartStore.getTooltipStore().getActiveIcon();
        const defaultStyles = chartStore.getStyles().indicator;
        const _a = defaultStyles.tooltip;
        const offsetLeft = _a.offsetLeft;
        const offsetTop = _a.offsetTop;
        const offsetRight = _a.offsetRight;
        this.drawIndicatorTooltip(
          ctx,
          pane.getId(),
          chartStore.getDataList(),
          crosshair,
          activeIcon,
          indicators,
          customApi,
          thousandsSeparator,
          decimalFoldThreshold,
          offsetLeft,
          offsetTop,
          bounding.width - offsetRight,
          defaultStyles
        );
      }
    };
    IndicatorTooltipView.prototype.drawIndicatorTooltip = function (
      ctx,
      paneId,
      dataList,
      crosshair,
      activeTooltipIcon,
      indicators,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      left,
      top,
      maxWidth,
      styles
    ) {
      const _this = this;
      const tooltipStyles = styles.tooltip;
      if (this.isDrawTooltip(crosshair, tooltipStyles)) {
        const tooltipTextStyles_1 = tooltipStyles.text;
        indicators.forEach(function (indicator) {
          let prevRowHeight = 0;
          const coordinate = { x: left, y: top };
          const _a = _this.getIndicatorTooltipData(
            dataList,
            crosshair,
            indicator,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            styles
          );
          const name = _a.name;
          const calcParamsText = _a.calcParamsText;
          const legends = _a.values;
          const icons = _a.icons;
          const nameValid = name.length > 0;
          const legendValid = legends.length > 0;
          if (nameValid || legendValid) {
            const _b = __read(_this.classifyTooltipIcons(icons), 3);
            const leftIcons = _b[0];
            const middleIcons = _b[1];
            const rightIcons = _b[2];
            prevRowHeight = _this.drawStandardTooltipIcons(
              ctx,
              activeTooltipIcon,
              leftIcons,
              coordinate,
              paneId,
              indicator.name,
              left,
              prevRowHeight,
              maxWidth
            );
            if (nameValid) {
              let text = name;
              if (calcParamsText.length > 0) {
                text = ''.concat(text).concat(calcParamsText);
              }
              prevRowHeight = _this.drawStandardTooltipLegends(
                ctx,
                [
                  {
                    title: { text: '', color: tooltipTextStyles_1.color },
                    value: { text, color: tooltipTextStyles_1.color }
                  }
                ],
                coordinate,
                left,
                prevRowHeight,
                maxWidth,
                tooltipTextStyles_1
              );
            }
            prevRowHeight = _this.drawStandardTooltipIcons(
              ctx,
              activeTooltipIcon,
              middleIcons,
              coordinate,
              paneId,
              indicator.name,
              left,
              prevRowHeight,
              maxWidth
            );
            if (legendValid) {
              prevRowHeight = _this.drawStandardTooltipLegends(
                ctx,
                legends,
                coordinate,
                left,
                prevRowHeight,
                maxWidth,
                tooltipStyles.text
              );
            }
            // draw right icons
            prevRowHeight = _this.drawStandardTooltipIcons(
              ctx,
              activeTooltipIcon,
              rightIcons,
              coordinate,
              paneId,
              indicator.name,
              left,
              prevRowHeight,
              maxWidth
            );
            top = coordinate.y + prevRowHeight;
          }
        });
      }
      return top;
    };
    IndicatorTooltipView.prototype.drawStandardTooltipIcons = function (
      ctx,
      activeIcon,
      icons,
      coordinate,
      paneId,
      indicatorName,
      left,
      prevRowHeight,
      maxWidth
    ) {
      const _this = this;
      if (icons.length > 0) {
        let width_1 = 0;
        let height_1 = 0;
        icons.forEach(function (icon) {
          const _a = icon.marginLeft;
          const marginLeft = _a === void 0 ? 0 : _a;
          const _b = icon.marginTop;
          const marginTop = _b === void 0 ? 0 : _b;
          const _c = icon.marginRight;
          const marginRight = _c === void 0 ? 0 : _c;
          const _d = icon.marginBottom;
          const marginBottom = _d === void 0 ? 0 : _d;
          const _e = icon.paddingLeft;
          const paddingLeft = _e === void 0 ? 0 : _e;
          const _f = icon.paddingTop;
          const paddingTop = _f === void 0 ? 0 : _f;
          const _g = icon.paddingRight;
          const paddingRight = _g === void 0 ? 0 : _g;
          const _h = icon.paddingBottom;
          const paddingBottom = _h === void 0 ? 0 : _h;
          const size = icon.size;
          const fontFamily = icon.fontFamily;
          const text = icon.icon;
          ctx.font = createFont(size, 'normal', fontFamily);
          width_1 += marginLeft + paddingLeft + ctx.measureText(text).width + paddingRight + marginRight;
          height_1 = Math.max(height_1, marginTop + paddingTop + size + paddingBottom + marginBottom);
        });
        if (coordinate.x + width_1 > maxWidth) {
          coordinate.x = left;
          coordinate.y += prevRowHeight;
          prevRowHeight = height_1;
        } else {
          prevRowHeight = Math.max(prevRowHeight, height_1);
        }
        icons.forEach(function (icon) {
          let _a;
          const _b = icon.marginLeft;
          const marginLeft = _b === void 0 ? 0 : _b;
          const _c = icon.marginTop;
          const marginTop = _c === void 0 ? 0 : _c;
          const _d = icon.marginRight;
          const marginRight = _d === void 0 ? 0 : _d;
          const _e = icon.paddingLeft;
          const paddingLeft = _e === void 0 ? 0 : _e;
          const _f = icon.paddingTop;
          const paddingTop = _f === void 0 ? 0 : _f;
          const _g = icon.paddingRight;
          const paddingRight = _g === void 0 ? 0 : _g;
          const _h = icon.paddingBottom;
          const paddingBottom = _h === void 0 ? 0 : _h;
          const color = icon.color;
          const activeColor = icon.activeColor;
          const size = icon.size;
          const fontFamily = icon.fontFamily;
          const text = icon.icon;
          const backgroundColor = icon.backgroundColor;
          const activeBackgroundColor = icon.activeBackgroundColor;
          const active =
            (activeIcon === null || activeIcon === void 0 ? void 0 : activeIcon.paneId) === paneId &&
            (activeIcon === null || activeIcon === void 0 ? void 0 : activeIcon.indicatorName) === indicatorName &&
            (activeIcon === null || activeIcon === void 0 ? void 0 : activeIcon.iconId) === icon.id;
          (_a = _this.createFigure(
            {
              name: 'text',
              attrs: { text, x: coordinate.x + marginLeft, y: coordinate.y + marginTop },
              styles: {
                paddingLeft,
                paddingTop,
                paddingRight,
                paddingBottom,
                color: active ? activeColor : color,
                size,
                family: fontFamily,
                backgroundColor: active ? activeBackgroundColor : backgroundColor
              }
            },
            {
              mouseClickEvent: _this._boundIconClickEvent({
                paneId,
                indicatorName,
                iconId: icon.id
              }),
              mouseMoveEvent: _this._boundIconMouseMoveEvent({
                paneId,
                indicatorName,
                iconId: icon.id
              })
            }
          )) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
          coordinate.x += marginLeft + paddingLeft + ctx.measureText(text).width + paddingRight + marginRight;
        });
      }
      return prevRowHeight;
    };
    IndicatorTooltipView.prototype.drawStandardTooltipLegends = function (
      ctx,
      legends,
      coordinate,
      left,
      prevRowHeight,
      maxWidth,
      styles
    ) {
      const _this = this;
      if (legends.length > 0) {
        const marginLeft_1 = styles.marginLeft;
        const marginTop_1 = styles.marginTop;
        const marginRight_1 = styles.marginRight;
        const marginBottom_1 = styles.marginBottom;
        const size_1 = styles.size;
        const family_1 = styles.family;
        const weight_1 = styles.weight;
        ctx.font = createFont(size_1, weight_1, family_1);
        legends.forEach(function (data) {
          let _a;
          let _b;
          const title = data.title;
          const value = data.value;
          const titleTextWidth = ctx.measureText(title.text).width;
          const valueTextWidth = ctx.measureText(value.text).width;
          const totalTextWidth = titleTextWidth + valueTextWidth;
          const h = marginTop_1 + size_1 + marginBottom_1;
          if (coordinate.x + marginLeft_1 + totalTextWidth + marginRight_1 > maxWidth) {
            coordinate.x = left;
            coordinate.y += prevRowHeight;
            prevRowHeight = h;
          } else {
            prevRowHeight = Math.max(prevRowHeight, h);
          }
          if (title.text.length > 0) {
            (_a = _this.createFigure({
              name: 'text',
              attrs: { x: coordinate.x + marginLeft_1, y: coordinate.y + marginTop_1, text: title.text },
              styles: { color: title.color, size: size_1, family: family_1, weight: weight_1 }
            })) === null || _a === void 0
              ? void 0
              : _a.draw(ctx);
          }
          (_b = _this.createFigure({
            name: 'text',
            attrs: { x: coordinate.x + marginLeft_1 + titleTextWidth, y: coordinate.y + marginTop_1, text: value.text },
            styles: { color: value.color, size: size_1, family: family_1, weight: weight_1 }
          })) === null || _b === void 0
            ? void 0
            : _b.draw(ctx);
          coordinate.x += marginLeft_1 + totalTextWidth + marginRight_1;
        });
      }
      return prevRowHeight;
    };
    IndicatorTooltipView.prototype.isDrawTooltip = function (crosshair, styles) {
      const showRule = styles.showRule;
      return (
        showRule === exports.TooltipShowRule.Always ||
        (showRule === exports.TooltipShowRule.FollowCross && isString(crosshair.paneId))
      );
    };
    IndicatorTooltipView.prototype.getIndicatorTooltipData = function (
      dataList,
      crosshair,
      indicator,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      styles
    ) {
      let _a;
      let _b;
      const tooltipStyles = styles.tooltip;
      const name = tooltipStyles.showName ? indicator.shortName : '';
      let calcParamsText = '';
      const calcParams = indicator.calcParams;
      if (calcParams.length > 0 && tooltipStyles.showParams) {
        calcParamsText = '('.concat(calcParams.join(','), ')');
      }
      const tooltipData = { name, calcParamsText, values: [], icons: tooltipStyles.icons };
      const dataIndex = crosshair.dataIndex;
      const result = (_a = indicator.result) !== null && _a !== void 0 ? _a : [];
      const legends = [];
      if (indicator.visible) {
        const indicatorData_1 = (_b = result[dataIndex]) !== null && _b !== void 0 ? _b : {};
        eachFigures(dataList, indicator, dataIndex, styles, function (figure, figureStyles) {
          if (isString(figure.title)) {
            const color = figureStyles.color;
            let value = indicatorData_1[figure.key];
            if (isNumber(value)) {
              value = formatPrecision(value, indicator.precision);
              if (indicator.shouldFormatBigNumber) {
                value = customApi.formatBigNumber(value);
              }
            }
            legends.push({
              title: { text: figure.title, color },
              value: {
                text: formatFoldDecimal(
                  formatThousands(
                    value !== null && value !== void 0 ? value : tooltipStyles.defaultValue,
                    thousandsSeparator
                  ),
                  decimalFoldThreshold
                ),
                color
              }
            });
          }
        });
        tooltipData.values = legends;
      }
      if (indicator.createTooltipDataSource !== null) {
        const widget = this.getWidget();
        const pane = widget.getPane();
        const chartStore = pane.getChart().getChartStore();
        const _c = indicator.createTooltipDataSource({
          kLineDataList: dataList,
          indicator,
          visibleRange: chartStore.getTimeScaleStore().getVisibleRange(),
          bounding: widget.getBounding(),
          crosshair,
          defaultStyles: styles,
          xAxis: pane.getChart().getXAxisPane().getAxisComponent(),
          yAxis: pane.getAxisComponent()
        });
        const customName = _c.name;
        const customCalcParamsText = _c.calcParamsText;
        const customLegends = _c.values;
        const customIcons = _c.icons;
        if (isString(customName) && tooltipStyles.showName) {
          tooltipData.name = customName;
        }
        if (isString(customCalcParamsText) && tooltipStyles.showParams) {
          tooltipData.calcParamsText = customCalcParamsText;
        }
        if (isValid(customIcons)) {
          tooltipData.icons = customIcons;
        }
        if (isValid(customLegends) && indicator.visible) {
          const optimizedLegends_1 = [];
          const color_1 = styles.tooltip.text.color;
          customLegends.forEach(function (data) {
            let title = { text: '', color: color_1 };
            if (isObject(data.title)) {
              title = data.title;
            } else {
              title.text = data.title;
            }
            let value = { text: '', color: color_1 };
            if (isObject(data.value)) {
              value = data.value;
            } else {
              value.text = data.value;
            }
            value.text = formatFoldDecimal(formatThousands(value.text, thousandsSeparator), decimalFoldThreshold);
            optimizedLegends_1.push({ title, value });
          });
          tooltipData.values = optimizedLegends_1;
        }
      }
      return tooltipData;
    };
    IndicatorTooltipView.prototype.classifyTooltipIcons = function (icons) {
      const leftIcons = [];
      const middleIcons = [];
      const rightIcons = [];
      icons.forEach(function (icon) {
        switch (icon.position) {
          case exports.TooltipIconPosition.Left: {
            leftIcons.push(icon);
            break;
          }
          case exports.TooltipIconPosition.Middle: {
            middleIcons.push(icon);
            break;
          }
          case exports.TooltipIconPosition.Right: {
            rightIcons.push(icon);
            break;
          }
        }
      });
      return [leftIcons, middleIcons, rightIcons];
    };
    return IndicatorTooltipView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const OverlayView = /** @class */ (function (_super) {
    __extends(OverlayView, _super);
    function OverlayView(widget) {
      const _this = _super.call(this, widget) || this;
      _this._initEvent();
      return _this;
    }
    OverlayView.prototype._initEvent = function () {
      const _this = this;
      const pane = this.getWidget().getPane();
      const paneId = pane.getId();
      const overlayStore = pane.getChart().getChartStore().getOverlayStore();
      this.registerEvent('mouseMoveEvent', function (event) {
        let _a;
        const progressInstanceInfo = overlayStore.getProgressInstanceInfo();
        if (progressInstanceInfo !== null) {
          const overlay = progressInstanceInfo.instance;
          let progressInstancePaneId = progressInstanceInfo.paneId;
          if (overlay.isStart()) {
            overlayStore.updateProgressInstanceInfo(paneId);
            progressInstancePaneId = paneId;
          }
          const index = overlay.points.length - 1;
          const key = ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index);
          if (overlay.isDrawing() && progressInstancePaneId === paneId) {
            overlay.eventMoveForDrawing(_this._coordinateToPoint(progressInstanceInfo.instance, event));
            (_a = overlay.onDrawing) === null || _a === void 0
              ? void 0
              : _a.call(overlay, { overlay, figureKey: key, figureIndex: index, ...event });
          }
          return _this._figureMouseMoveEvent(overlay, 1 /* EventOverlayInfoFigureType.Point */, key, index, 0)(event);
        }
        overlayStore.setHoverInstanceInfo(
          {
            paneId,
            instance: null,
            figureType: 0 /* EventOverlayInfoFigureType.None */,
            figureKey: '',
            figureIndex: -1,
            attrsIndex: -1
          },
          event
        );
        return false;
      })
        .registerEvent('mouseClickEvent', function (event) {
          let _a;
          let _b;
          const progressInstanceInfo = overlayStore.getProgressInstanceInfo();
          if (progressInstanceInfo !== null) {
            const overlay = progressInstanceInfo.instance;
            let progressInstancePaneId = progressInstanceInfo.paneId;
            if (overlay.isStart()) {
              overlayStore.updateProgressInstanceInfo(paneId, true);
              progressInstancePaneId = paneId;
            }
            const index = overlay.points.length - 1;
            const key = ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index);
            if (overlay.isDrawing() && progressInstancePaneId === paneId) {
              overlay.eventMoveForDrawing(_this._coordinateToPoint(overlay, event));
              (_a = overlay.onDrawing) === null || _a === void 0
                ? void 0
                : _a.call(overlay, { overlay, figureKey: key, figureIndex: index, ...event });
              overlay.nextStep();
              if (!overlay.isDrawing()) {
                overlayStore.progressInstanceComplete();
                (_b = overlay.onDrawEnd) === null || _b === void 0
                  ? void 0
                  : _b.call(overlay, { overlay, figureKey: key, figureIndex: index, ...event });
              }
            }
            return _this._figureMouseClickEvent(
              overlay,
              1 /* EventOverlayInfoFigureType.Point */,
              key,
              index,
              0
            )(event);
          }
          overlayStore.setClickInstanceInfo(
            {
              paneId,
              instance: null,
              figureType: 0 /* EventOverlayInfoFigureType.None */,
              figureKey: '',
              figureIndex: -1,
              attrsIndex: -1
            },
            event
          );
          return false;
        })
        .registerEvent('mouseDoubleClickEvent', function (event) {
          let _a;
          const progressInstanceInfo = overlayStore.getProgressInstanceInfo();
          if (progressInstanceInfo !== null) {
            const overlay = progressInstanceInfo.instance;
            const progressInstancePaneId = progressInstanceInfo.paneId;
            if (overlay.isDrawing() && progressInstancePaneId === paneId) {
              overlay.forceComplete();
              if (!overlay.isDrawing()) {
                overlayStore.progressInstanceComplete();
                const index_1 = overlay.points.length - 1;
                const key = ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index_1);
                (_a = overlay.onDrawEnd) === null || _a === void 0
                  ? void 0
                  : _a.call(overlay, { overlay, figureKey: key, figureIndex: index_1, ...event });
              }
            }
            const index = overlay.points.length - 1;
            return _this._figureMouseClickEvent(
              overlay,
              1 /* EventOverlayInfoFigureType.Point */,
              ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index),
              index,
              0
            )(event);
          }
          return false;
        })
        .registerEvent('mouseRightClickEvent', function (event) {
          const progressInstanceInfo = overlayStore.getProgressInstanceInfo();
          if (progressInstanceInfo !== null) {
            const overlay = progressInstanceInfo.instance;
            if (overlay.isDrawing()) {
              const index = overlay.points.length - 1;
              return _this._figureMouseRightClickEvent(
                overlay,
                1 /* EventOverlayInfoFigureType.Point */,
                ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index),
                index,
                0
              )(event);
            }
          }
          return false;
        })
        .registerEvent('mouseUpEvent', function (event) {
          let _a;
          const _b = overlayStore.getPressedInstanceInfo();
          const instance = _b.instance;
          const figureIndex = _b.figureIndex;
          const figureKey = _b.figureKey;
          if (instance !== null) {
            (_a = instance.onPressedMoveEnd) === null || _a === void 0
              ? void 0
              : _a.call(instance, { overlay: instance, figureKey, figureIndex, ...event });
          }
          overlayStore.setPressedInstanceInfo({
            paneId,
            instance: null,
            figureType: 0 /* EventOverlayInfoFigureType.None */,
            figureKey: '',
            figureIndex: -1,
            attrsIndex: -1
          });
          return false;
        })
        .registerEvent('pressedMouseMoveEvent', function (event) {
          let _a;
          let _b;
          const _c = overlayStore.getPressedInstanceInfo();
          const instance = _c.instance;
          const figureType = _c.figureType;
          const figureIndex = _c.figureIndex;
          const figureKey = _c.figureKey;
          if (instance !== null) {
            if (!instance.lock) {
              if (
                !((_b =
                  (_a = instance.onPressedMoving) === null || _a === void 0
                    ? void 0
                    : _a.call(instance, {
                        overlay: instance,
                        figureIndex,
                        figureKey,
                        ...event
                      })) !== null && _b !== void 0
                  ? _b
                  : false)
              ) {
                const point = _this._coordinateToPoint(instance, event);
                if (figureType === 1 /* EventOverlayInfoFigureType.Point */) {
                  instance.eventPressedPointMove(point, figureIndex);
                } else {
                  instance.eventPressedOtherMove(
                    point,
                    _this.getWidget().getPane().getChart().getChartStore().getTimeScaleStore()
                  );
                }
              }
            }
            return true;
          }
          return false;
        });
    };
    OverlayView.prototype._createFigureEvents = function (
      overlay,
      figureType,
      figureKey,
      figureIndex,
      attrsIndex,
      ignoreEvent
    ) {
      let eventHandler;
      if (!overlay.isDrawing()) {
        let eventTypes = [];
        if (isValid(ignoreEvent)) {
          if (isBoolean(ignoreEvent)) {
            if (ignoreEvent) {
              eventTypes = getAllOverlayFigureIgnoreEventTypes();
            }
          } else {
            eventTypes = ignoreEvent;
          }
        }
        if (eventTypes.length === 0) {
          return {
            mouseMoveEvent: this._figureMouseMoveEvent(overlay, figureType, figureKey, figureIndex, attrsIndex),
            mouseDownEvent: this._figureMouseDownEvent(overlay, figureType, figureKey, figureIndex, attrsIndex),
            mouseClickEvent: this._figureMouseClickEvent(overlay, figureType, figureKey, figureIndex, attrsIndex),
            mouseRightClickEvent: this._figureMouseRightClickEvent(
              overlay,
              figureType,
              figureKey,
              figureIndex,
              attrsIndex
            ),
            mouseDoubleClickEvent: this._figureMouseDoubleClickEvent(
              overlay,
              figureType,
              figureKey,
              figureIndex,
              attrsIndex
            )
          };
        }
        eventHandler = {};
        // [
        //   'mouseClickEvent', mouseDoubleClickEvent, 'mouseRightClickEvent',
        //   'tapEvent', 'doubleTapEvent', 'mouseDownEvent',
        //   'touchStartEvent', 'mouseMoveEvent', 'touchMoveEvent'
        // ]
        if (!eventTypes.includes('mouseMoveEvent') && !eventTypes.includes('touchMoveEvent')) {
          eventHandler.mouseMoveEvent = this._figureMouseMoveEvent(
            overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          );
        }
        if (!eventTypes.includes('mouseDownEvent') && !eventTypes.includes('touchStartEvent')) {
          eventHandler.mouseDownEvent = this._figureMouseDownEvent(
            overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          );
        }
        if (!eventTypes.includes('mouseClickEvent') && !eventTypes.includes('tapEvent')) {
          eventHandler.mouseClickEvent = this._figureMouseClickEvent(
            overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          );
        }
        if (!eventTypes.includes('mouseDoubleClickEvent') && !eventTypes.includes('doubleTapEvent')) {
          eventHandler.mouseDoubleClickEvent = this._figureMouseDoubleClickEvent(
            overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          );
        }
        if (!eventTypes.includes('mouseRightClickEvent')) {
          eventHandler.mouseRightClickEvent = this._figureMouseRightClickEvent(
            overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          );
        }
      }
      return eventHandler;
    };
    OverlayView.prototype._figureMouseMoveEvent = function (overlay, figureType, figureKey, figureIndex, attrsIndex) {
      const _this = this;
      return function (event) {
        const pane = _this.getWidget().getPane();
        const overlayStore = pane.getChart().getChartStore().getOverlayStore();
        overlayStore.setHoverInstanceInfo(
          {
            paneId: pane.getId(),
            instance: overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          },
          event
        );
        return true;
      };
    };
    OverlayView.prototype._figureMouseDownEvent = function (overlay, figureType, figureKey, figureIndex, attrsIndex) {
      const _this = this;
      return function (event) {
        let _a;
        const pane = _this.getWidget().getPane();
        const paneId = pane.getId();
        const overlayStore = pane.getChart().getChartStore().getOverlayStore();
        overlay.startPressedMove(_this._coordinateToPoint(overlay, event));
        (_a = overlay.onPressedMoveStart) === null || _a === void 0
          ? void 0
          : _a.call(overlay, { overlay, figureIndex, figureKey, ...event });
        overlayStore.setPressedInstanceInfo({
          paneId,
          instance: overlay,
          figureType,
          figureKey,
          figureIndex,
          attrsIndex
        });
        return true;
      };
    };
    OverlayView.prototype._figureMouseClickEvent = function (overlay, figureType, figureKey, figureIndex, attrsIndex) {
      const _this = this;
      return function (event) {
        const pane = _this.getWidget().getPane();
        const paneId = pane.getId();
        const overlayStore = pane.getChart().getChartStore().getOverlayStore();
        overlayStore.setClickInstanceInfo(
          {
            paneId,
            instance: overlay,
            figureType,
            figureKey,
            figureIndex,
            attrsIndex
          },
          event
        );
        return true;
      };
    };
    OverlayView.prototype._figureMouseDoubleClickEvent = function (
      overlay,
      _figureType,
      figureKey,
      figureIndex,
      _attrsIndex
    ) {
      return function (event) {
        let _a;
        (_a = overlay.onDoubleClick) === null || _a === void 0
          ? void 0
          : _a.call(overlay, { ...event, figureIndex, figureKey, overlay });
        return true;
      };
    };
    OverlayView.prototype._figureMouseRightClickEvent = function (
      overlay,
      _figureType,
      figureKey,
      figureIndex,
      _attrsIndex
    ) {
      const _this = this;
      return function (event) {
        let _a;
        let _b;
        if (
          !((_b =
            (_a = overlay.onRightClick) === null || _a === void 0
              ? void 0
              : _a.call(overlay, { overlay, figureIndex, figureKey, ...event })) !== null && _b !== void 0
            ? _b
            : false)
        ) {
          const pane = _this.getWidget().getPane();
          const overlayStore = pane.getChart().getChartStore().getOverlayStore();
          overlayStore.removeInstance(overlay);
        }
        return true;
      };
    };
    OverlayView.prototype._coordinateToPoint = function (overlay, coordinate) {
      let _a;
      const point = {};
      const pane = this.getWidget().getPane();
      const chart = pane.getChart();
      const paneId = pane.getId();
      const timeScaleStore = chart.getChartStore().getTimeScaleStore();
      if (this.coordinateToPointTimestampDataIndexFlag()) {
        const xAxis = chart.getXAxisPane().getAxisComponent();
        const dataIndex = xAxis.convertFromPixel(coordinate.x);
        const timestamp =
          (_a = timeScaleStore.dataIndexToTimestamp(dataIndex)) !== null && _a !== void 0 ? _a : undefined;
        point.dataIndex = dataIndex;
        point.timestamp = timestamp;
      }
      if (this.coordinateToPointValueFlag()) {
        const yAxis = pane.getAxisComponent();
        let value = yAxis.convertFromPixel(coordinate.y);
        if (
          overlay.mode !== exports.OverlayMode.Normal &&
          paneId === PaneIdConstants.CANDLE &&
          isNumber(point.dataIndex)
        ) {
          const kLineData = timeScaleStore.getDataByDataIndex(point.dataIndex);
          if (kLineData !== null) {
            const modeSensitivity = overlay.modeSensitivity;
            if (value > kLineData.high) {
              if (overlay.mode === exports.OverlayMode.WeakMagnet) {
                const highY = yAxis.convertToPixel(kLineData.high);
                var buffValue = yAxis.convertFromPixel(highY - modeSensitivity);
                if (value < buffValue) {
                  value = kLineData.high;
                }
              } else {
                value = kLineData.high;
              }
            } else if (value < kLineData.low) {
              if (overlay.mode === exports.OverlayMode.WeakMagnet) {
                const lowY = yAxis.convertToPixel(kLineData.low);
                var buffValue = yAxis.convertFromPixel(lowY - modeSensitivity);
                if (value > buffValue) {
                  value = kLineData.low;
                }
              } else {
                value = kLineData.low;
              }
            } else {
              const max = Math.max(kLineData.open, kLineData.close);
              const min = Math.min(kLineData.open, kLineData.close);
              if (value > max) {
                if (value - max < kLineData.high - value) {
                  value = max;
                } else {
                  value = kLineData.high;
                }
              } else if (value < min) {
                if (value - kLineData.low < min - value) {
                  value = kLineData.low;
                } else {
                  value = min;
                }
              } else if (max - value < value - min) {
                value = max;
              } else {
                value = min;
              }
            }
          }
        }
        point.value = value;
      }
      return point;
    };
    OverlayView.prototype.coordinateToPointValueFlag = function () {
      return true;
    };
    OverlayView.prototype.coordinateToPointTimestampDataIndexFlag = function () {
      return true;
    };
    OverlayView.prototype.dispatchEvent = function (name, event, other) {
      if (this.getWidget().getPane().getChart().getChartStore().getOverlayStore().isDrawing()) {
        return this.onEvent(name, event, other);
      }
      return _super.prototype.dispatchEvent.call(this, name, event, other);
    };
    OverlayView.prototype.checkEventOn = function () {
      return true;
    };
    OverlayView.prototype.drawImp = function (ctx) {
      const _this = this;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const paneId = pane.getId();
      const chart = pane.getChart();
      const yAxis = pane.getAxisComponent();
      const xAxis = chart.getXAxisPane().getAxisComponent();
      const bounding = widget.getBounding();
      const chartStore = chart.getChartStore();
      const customApi = chartStore.getCustomApi();
      const thousandsSeparator = chartStore.getThousandsSeparator();
      const decimalFoldThreshold = chartStore.getDecimalFoldThreshold();
      const timeScaleStore = chartStore.getTimeScaleStore();
      const dateTimeFormat = timeScaleStore.getDateTimeFormat();
      const barSpace = timeScaleStore.getBarSpace();
      const precision = chartStore.getPrecision();
      const defaultStyles = chartStore.getStyles().overlay;
      const overlayStore = chartStore.getOverlayStore();
      const hoverInstanceInfo = overlayStore.getHoverInstanceInfo();
      const clickInstanceInfo = overlayStore.getClickInstanceInfo();
      const overlays = this.getCompleteOverlays(overlayStore, paneId);
      const paneIndicators = chartStore.getIndicatorStore().getInstances(paneId);
      const overlayPrecision = paneIndicators.reduce(
        function (prev, indicator) {
          const precision = indicator.precision;
          prev[indicator.name] = precision;
          prev.max = Math.max(prev.max, precision);
          prev.min = Math.min(prev.min, precision);
          prev.excludePriceVolumeMax = Math.max(prev.excludePriceVolumeMax, precision);
          prev.excludePriceVolumeMin = Math.min(prev.excludePriceVolumeMin, precision);
          return prev;
        },
        {
          ...precision,
          max: Math.max(precision.price, precision.volume),
          min: Math.min(precision.price, precision.volume),
          excludePriceVolumeMax: Number.MIN_SAFE_INTEGER,
          excludePriceVolumeMin: Number.MAX_SAFE_INTEGER
        }
      );
      overlays.forEach(function (overlay) {
        if (overlay.visible) {
          _this._drawOverlay(
            ctx,
            overlay,
            bounding,
            barSpace,
            overlayPrecision,
            dateTimeFormat,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            defaultStyles,
            xAxis,
            yAxis,
            hoverInstanceInfo,
            clickInstanceInfo,
            timeScaleStore
          );
        }
      });
      const progressInstanceInfo = overlayStore.getProgressInstanceInfo();
      if (progressInstanceInfo !== null) {
        const overlay = this.getProgressOverlay(progressInstanceInfo, paneId);
        // eslint-disable-next-line @typescript-eslint/prefer-optional-chain
        if (overlay !== null && overlay.visible) {
          this._drawOverlay(
            ctx,
            overlay,
            bounding,
            barSpace,
            overlayPrecision,
            dateTimeFormat,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            defaultStyles,
            xAxis,
            yAxis,
            hoverInstanceInfo,
            clickInstanceInfo,
            timeScaleStore
          );
        }
      }
    };
    OverlayView.prototype._drawOverlay = function (
      ctx,
      overlay,
      bounding,
      barSpace,
      precision,
      dateTimeFormat,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      defaultStyles,
      xAxis,
      yAxis,
      hoverInstanceInfo,
      clickInstanceInfo,
      timeScaleStore
    ) {
      const points = overlay.points;
      const coordinates = points.map(function (point) {
        let _a;
        let _b;
        let dataIndex = point.dataIndex;
        if (isNumber(point.timestamp)) {
          dataIndex = timeScaleStore.timestampToDataIndex(point.timestamp);
        }
        const coordinate = { x: 0, y: 0 };
        if (isNumber(dataIndex)) {
          coordinate.x =
            (_a = xAxis === null || xAxis === void 0 ? void 0 : xAxis.convertToPixel(dataIndex)) !== null &&
            _a !== void 0
              ? _a
              : 0;
        }
        if (isNumber(point.value)) {
          coordinate.y =
            (_b = yAxis === null || yAxis === void 0 ? void 0 : yAxis.convertToPixel(point.value)) !== null &&
            _b !== void 0
              ? _b
              : 0;
        }
        return coordinate;
      });
      if (coordinates.length > 0) {
        const figures = [].concat(
          this.getFigures(
            overlay,
            coordinates,
            bounding,
            barSpace,
            precision,
            thousandsSeparator,
            decimalFoldThreshold,
            dateTimeFormat,
            defaultStyles,
            xAxis,
            yAxis
          )
        );
        this.drawFigures(ctx, overlay, figures, defaultStyles);
      }
      this.drawDefaultFigures(
        ctx,
        overlay,
        coordinates,
        bounding,
        precision,
        dateTimeFormat,
        customApi,
        thousandsSeparator,
        decimalFoldThreshold,
        defaultStyles,
        xAxis,
        yAxis,
        hoverInstanceInfo,
        clickInstanceInfo
      );
    };
    OverlayView.prototype.drawFigures = function (ctx, overlay, figures, defaultStyles) {
      const _this = this;
      figures.forEach(function (figure, figureIndex) {
        const type = figure.type;
        const styles = figure.styles;
        const attrs = figure.attrs;
        const ignoreEvent = figure.ignoreEvent;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        const attrsArray = [].concat(attrs);
        attrsArray.forEach(function (ats, attrsIndex) {
          let _a;
          let _b;
          let _c;
          const events = _this._createFigureEvents(
            overlay,
            2 /* EventOverlayInfoFigureType.Other */,
            (_a = figure.key) !== null && _a !== void 0 ? _a : '',
            figureIndex,
            attrsIndex,
            ignoreEvent
          );
          const ss = {
            ...defaultStyles[type],
            ...((_b = overlay.styles) === null || _b === void 0 ? void 0 : _b[type]),
            ...styles
          };
          (_c = _this.createFigure(
            {
              name: type,
              attrs: ats,
              styles: ss
            },
            events
          )) === null || _c === void 0
            ? void 0
            : _c.draw(ctx);
        });
      });
    };
    OverlayView.prototype.getCompleteOverlays = function (overlayStore, paneId) {
      return overlayStore.getInstances(paneId);
    };
    OverlayView.prototype.getProgressOverlay = function (info, paneId) {
      if (info.paneId === paneId) {
        return info.instance;
      }
      return null;
    };
    OverlayView.prototype.getFigures = function (
      overlay,
      coordinates,
      bounding,
      barSpace,
      precision,
      thousandsSeparator,
      decimalFoldThreshold,
      dateTimeFormat,
      defaultStyles,
      xAxis,
      yAxis
    ) {
      let _a;
      let _b;
      return (_b =
        (_a = overlay.createPointFigures) === null || _a === void 0
          ? void 0
          : _a.call(overlay, {
              overlay,
              coordinates,
              bounding,
              barSpace,
              precision,
              thousandsSeparator,
              decimalFoldThreshold,
              dateTimeFormat,
              defaultStyles,
              xAxis,
              yAxis
            })) !== null && _b !== void 0
        ? _b
        : [];
    };
    OverlayView.prototype.drawDefaultFigures = function (
      ctx,
      overlay,
      coordinates,
      _bounding,
      _precision,
      _dateTimeFormat,
      _customApi,
      _thousandsSeparator,
      _drawDefaultFigures,
      defaultStyles,
      _xAxis,
      _yAxis,
      hoverInstanceInfo,
      clickInstanceInfo
    ) {
      const _this = this;
      let _a;
      let _b;
      if (overlay.needDefaultPointFigure) {
        if (
          (((_a = hoverInstanceInfo.instance) === null || _a === void 0 ? void 0 : _a.id) === overlay.id &&
            hoverInstanceInfo.figureType !== 0) /* EventOverlayInfoFigureType.None */ ||
          (((_b = clickInstanceInfo.instance) === null || _b === void 0 ? void 0 : _b.id) === overlay.id &&
            clickInstanceInfo.figureType !== 0) /* EventOverlayInfoFigureType.None */
        ) {
          const styles = overlay.styles;
          const pointStyles_1 = {
            ...defaultStyles.point,
            ...(styles === null || styles === void 0 ? void 0 : styles.point)
          };
          coordinates.forEach(function (_a, index) {
            let _b;
            let _c;
            let _d;
            const x = _a.x;
            const y = _a.y;
            let radius = pointStyles_1.radius;
            let color = pointStyles_1.color;
            let borderColor = pointStyles_1.borderColor;
            let borderSize = pointStyles_1.borderSize;
            if (
              ((_b = hoverInstanceInfo.instance) === null || _b === void 0 ? void 0 : _b.id) === overlay.id &&
              hoverInstanceInfo.figureType === 1 /* EventOverlayInfoFigureType.Point */ &&
              hoverInstanceInfo.figureIndex === index
            ) {
              radius = pointStyles_1.activeRadius;
              color = pointStyles_1.activeColor;
              borderColor = pointStyles_1.activeBorderColor;
              borderSize = pointStyles_1.activeBorderSize;
            }
            (_c = _this.createFigure(
              {
                name: 'circle',
                attrs: { x, y, r: radius + borderSize },
                styles: { color: borderColor }
              },
              _this._createFigureEvents(
                overlay,
                1 /* EventOverlayInfoFigureType.Point */,
                ''.concat(OVERLAY_FIGURE_KEY_PREFIX, 'point_').concat(index),
                index,
                0
              )
            )) === null || _c === void 0
              ? void 0
              : _c.draw(ctx);
            (_d = _this.createFigure({
              name: 'circle',
              attrs: { x, y, r: radius },
              styles: { color }
            })) === null || _d === void 0
              ? void 0
              : _d.draw(ctx);
          });
        }
      }
    };
    return OverlayView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorWidget = /** @class */ (function (_super) {
    __extends(IndicatorWidget, _super);
    function IndicatorWidget(rootContainer, pane) {
      const _this = _super.call(this, rootContainer, pane) || this;
      _this._gridView = new GridView(_this);
      _this._indicatorView = new IndicatorView(_this);
      _this._crosshairLineView = new CrosshairLineView(_this);
      _this._tooltipView = _this.createTooltipView();
      _this._overlayView = new OverlayView(_this);
      _this.addChild(_this._tooltipView);
      _this.addChild(_this._overlayView);
      _this.getContainer().style.cursor = 'crosshair';
      _this.registerEvent('mouseMoveEvent', function () {
        pane.getChart().getChartStore().getTooltipStore().setActiveIcon();
        return false;
      });
      return _this;
    }
    IndicatorWidget.prototype.getName = function () {
      return WidgetNameConstants.MAIN;
    };
    IndicatorWidget.prototype.updateMain = function (ctx) {
      this.updateMainContent(ctx);
      this._indicatorView.draw(ctx);
      this._gridView.draw(ctx);
    };
    IndicatorWidget.prototype.createTooltipView = function () {
      return new IndicatorTooltipView(this);
    };
    IndicatorWidget.prototype.updateMainContent = function (_ctx) {};
    IndicatorWidget.prototype.updateOverlay = function (ctx) {
      this._overlayView.draw(ctx);
      this._crosshairLineView.draw(ctx);
      this._tooltipView.draw(ctx);
    };
    return IndicatorWidget;
  })(DrawWidget);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleAreaView = /** @class */ (function (_super) {
    __extends(CandleAreaView, _super);
    function CandleAreaView() {
      const _this = (_super !== null && _super.apply(this, arguments)) || this;
      _this._ripplePoint = _this.createFigure({
        name: 'circle',
        attrs: {
          x: 0,
          y: 0,
          r: 0
        },
        styles: {
          style: 'fill'
        }
      });
      _this._animationFrameTime = 0;
      _this._animation = new Animation({ iterationCount: Infinity }).doFrame(function (time) {
        _this._animationFrameTime = time;
        const pane = _this.getWidget().getPane();
        pane.getChart().updatePane(0 /* UpdateLevel.Main */, pane.getId());
      });
      return _this;
    }
    CandleAreaView.prototype.drawImp = function (ctx) {
      let _a;
      let _b;
      let _c;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const chart = pane.getChart();
      const dataList = chart.getDataList();
      const lastDataIndex = dataList.length - 1;
      const bounding = widget.getBounding();
      const yAxis = pane.getAxisComponent();
      const styles = chart.getStyles().candle.area;
      const coordinates = [];
      let minY = Number.MAX_SAFE_INTEGER;
      let areaStartX = Number.MIN_SAFE_INTEGER;
      let ripplePointCoordinate = null;
      this.eachChildren(function (data) {
        const kLineData = data.data;
        const x = data.x;
        const value = kLineData === null || kLineData === void 0 ? void 0 : kLineData[styles.value];
        if (isNumber(value)) {
          const y = yAxis.convertToPixel(value);
          if (areaStartX === Number.MIN_SAFE_INTEGER) {
            areaStartX = x;
          }
          coordinates.push({ x, y });
          minY = Math.min(minY, y);
          if (data.dataIndex === lastDataIndex) {
            ripplePointCoordinate = { x, y };
          }
        }
      });
      if (coordinates.length > 0) {
        (_a = this.createFigure({
          name: 'line',
          attrs: { coordinates },
          styles: {
            color: styles.lineColor,
            size: styles.lineSize,
            smooth: styles.smooth
          }
        })) === null || _a === void 0
          ? void 0
          : _a.draw(ctx);
        // render area
        const backgroundColor = styles.backgroundColor;
        let color = void 0;
        if (isArray(backgroundColor)) {
          const gradient_1 = ctx.createLinearGradient(0, bounding.height, 0, minY);
          try {
            backgroundColor.forEach(function (_a) {
              const offset = _a.offset;
              const color = _a.color;
              gradient_1.addColorStop(offset, color);
            });
          } catch (e) {}
          color = gradient_1;
        } else {
          color = backgroundColor;
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(areaStartX, bounding.height);
        ctx.lineTo(coordinates[0].x, coordinates[0].y);
        lineTo(ctx, coordinates, styles.smooth);
        ctx.lineTo(coordinates[coordinates.length - 1].x, bounding.height);
        ctx.closePath();
        ctx.fill();
      }
      const pointStyles = styles.point;
      if (pointStyles.show && isValid(ripplePointCoordinate)) {
        (_b = this.createFigure({
          name: 'circle',
          attrs: {
            x: ripplePointCoordinate.x,
            y: ripplePointCoordinate.y,
            r: pointStyles.radius
          },
          styles: {
            style: 'fill',
            color: pointStyles.color
          }
        })) === null || _b === void 0
          ? void 0
          : _b.draw(ctx);
        let rippleRadius = pointStyles.rippleRadius;
        if (pointStyles.animation) {
          rippleRadius =
            pointStyles.radius +
            (this._animationFrameTime / pointStyles.animationDuration) *
              (pointStyles.rippleRadius - pointStyles.radius);
          this._animation.setDuration(pointStyles.animationDuration).start();
        }
        (_c = this._ripplePoint) === null || _c === void 0
          ? void 0
          : _c
              .setAttrs({
                x: ripplePointCoordinate.x,
                y: ripplePointCoordinate.y,
                r: rippleRadius
              })
              .setStyles({ style: 'fill', color: pointStyles.rippleColor })
              .draw(ctx);
      } else {
        this.stopAnimation();
      }
    };
    CandleAreaView.prototype.stopAnimation = function () {
      this._animation.stop();
    };
    return CandleAreaView;
  })(ChildrenView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleHighLowPriceView = /** @class */ (function (_super) {
    __extends(CandleHighLowPriceView, _super);
    function CandleHighLowPriceView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CandleHighLowPriceView.prototype.drawImp = function (ctx) {
      const widget = this.getWidget();
      const pane = widget.getPane();
      const chartStore = pane.getChart().getChartStore();
      const priceMarkStyles = chartStore.getStyles().candle.priceMark;
      const highPriceMarkStyles = priceMarkStyles.high;
      const lowPriceMarkStyles = priceMarkStyles.low;
      if (priceMarkStyles.show && (highPriceMarkStyles.show || lowPriceMarkStyles.show)) {
        const thousandsSeparator = chartStore.getThousandsSeparator();
        const decimalFoldThreshold = chartStore.getDecimalFoldThreshold();
        const precision = chartStore.getPrecision();
        const yAxis = pane.getAxisComponent();
        let high_1 = Number.MIN_SAFE_INTEGER;
        let highX_1 = 0;
        let low_1 = Number.MAX_SAFE_INTEGER;
        let lowX_1 = 0;
        this.eachChildren(function (data) {
          const kLineData = data.data;
          const x = data.x;
          if (isValid(kLineData)) {
            if (high_1 < kLineData.high) {
              high_1 = kLineData.high;
              highX_1 = x;
            }
            if (low_1 > kLineData.low) {
              low_1 = kLineData.low;
              lowX_1 = x;
            }
          }
        });
        const highY = yAxis.convertToPixel(high_1);
        const lowY = yAxis.convertToPixel(low_1);
        if (highPriceMarkStyles.show && high_1 !== Number.MIN_SAFE_INTEGER) {
          this._drawMark(
            ctx,
            formatFoldDecimal(
              formatThousands(formatPrecision(high_1, precision.price), thousandsSeparator),
              decimalFoldThreshold
            ),
            { x: highX_1, y: highY },
            highY < lowY ? [-2, -5] : [2, 5],
            highPriceMarkStyles
          );
        }
        if (lowPriceMarkStyles.show && low_1 !== Number.MAX_SAFE_INTEGER) {
          this._drawMark(
            ctx,
            formatFoldDecimal(
              formatThousands(formatPrecision(low_1, precision.price), thousandsSeparator),
              decimalFoldThreshold
            ),
            { x: lowX_1, y: lowY },
            highY < lowY ? [2, 5] : [-2, -5],
            lowPriceMarkStyles
          );
        }
      }
    };
    CandleHighLowPriceView.prototype._drawMark = function (ctx, text, coordinate, offsets, styles) {
      let _a;
      let _b;
      let _c;
      const startX = coordinate.x;
      const startY = coordinate.y + offsets[0];
      (_a = this.createFigure({
        name: 'line',
        attrs: {
          coordinates: [
            { x: startX - 2, y: startY + offsets[0] },
            { x: startX, y: startY },
            { x: startX + 2, y: startY + offsets[0] }
          ]
        },
        styles: { color: styles.color }
      })) === null || _a === void 0
        ? void 0
        : _a.draw(ctx);
      let lineEndX;
      let textStartX;
      let textAlign;
      const width = this.getWidget().getBounding().width;
      if (startX > width / 2) {
        lineEndX = startX - 5;
        textStartX = lineEndX - styles.textOffset;
        textAlign = 'right';
      } else {
        lineEndX = startX + 5;
        textAlign = 'left';
        textStartX = lineEndX + styles.textOffset;
      }
      const y = startY + offsets[1];
      (_b = this.createFigure({
        name: 'line',
        attrs: {
          coordinates: [
            { x: startX, y: startY },
            { x: startX, y },
            { x: lineEndX, y }
          ]
        },
        styles: { color: styles.color }
      })) === null || _b === void 0
        ? void 0
        : _b.draw(ctx);
      (_c = this.createFigure({
        name: 'text',
        attrs: {
          x: textStartX,
          y,
          text,
          align: textAlign,
          baseline: 'middle'
        },
        styles: {
          color: styles.color,
          size: styles.textSize,
          family: styles.textFamily,
          weight: styles.textWeight
        }
      })) === null || _c === void 0
        ? void 0
        : _c.draw(ctx);
    };
    return CandleHighLowPriceView;
  })(ChildrenView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleLastPriceView = /** @class */ (function (_super) {
    __extends(CandleLastPriceView, _super);
    function CandleLastPriceView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CandleLastPriceView.prototype.drawImp = function (ctx) {
      let _a;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const chartStore = pane.getChart().getChartStore();
      const priceMarkStyles = chartStore.getStyles().candle.priceMark;
      const lastPriceMarkStyles = priceMarkStyles.last;
      const lastPriceMarkLineStyles = lastPriceMarkStyles.line;
      if (priceMarkStyles.show && lastPriceMarkStyles.show && lastPriceMarkLineStyles.show) {
        const yAxis = pane.getAxisComponent();
        const dataList = chartStore.getDataList();
        const data = dataList[dataList.length - 1];
        if (data != null) {
          const close_1 = data.close;
          const open_1 = data.open;
          const priceY = yAxis.convertToNicePixel(close_1);
          let color = void 0;
          if (close_1 > open_1) {
            color = lastPriceMarkStyles.upColor;
          } else if (close_1 < open_1) {
            color = lastPriceMarkStyles.downColor;
          } else {
            color = lastPriceMarkStyles.noChangeColor;
          }
          (_a = this.createFigure({
            name: 'line',
            attrs: {
              coordinates: [
                { x: 0, y: priceY },
                { x: bounding.width, y: priceY }
              ]
            },
            styles: {
              style: lastPriceMarkLineStyles.style,
              color,
              size: lastPriceMarkLineStyles.size,
              dashedValue: lastPriceMarkLineStyles.dashedValue
            }
          })) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
        }
      }
    };
    return CandleLastPriceView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const zhCN = {
    time: '时间：',
    open: '开：',
    high: '高：',
    low: '低：',
    close: '收：',
    volume: '成交量：',
    turnover: '成交额：',
    change: '涨幅：'
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const enUS = {
    time: 'Time: ',
    open: 'Open: ',
    high: 'High: ',
    low: 'Low: ',
    close: 'Close: ',
    volume: 'Volume: ',
    turnover: 'Turnover: ',
    change: 'Change: '
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const locales = {
    'zh-CN': zhCN,
    'en-US': enUS
  };
  function registerLocale(locale, ls) {
    locales[locale] = { ...locales[locale], ...ls };
  }
  function getSupportedLocales() {
    return Object.keys(locales);
  }
  function i18n(key, locale) {
    let _a;
    let _b;
    return (_b = (_a = locales[locale]) === null || _a === void 0 ? void 0 : _a[key]) !== null && _b !== void 0
      ? _b
      : key;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleTooltipView = /** @class */ (function (_super) {
    __extends(CandleTooltipView, _super);
    function CandleTooltipView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CandleTooltipView.prototype.drawImp = function (ctx) {
      const widget = this.getWidget();
      const pane = widget.getPane();
      const paneId = pane.getId();
      const chartStore = pane.getChart().getChartStore();
      const crosshair = chartStore.getTooltipStore().getCrosshair();
      if (isValid(crosshair.kLineData)) {
        const bounding = widget.getBounding();
        const yAxisBounding = pane.getYAxisWidget().getBounding();
        const dataList = chartStore.getDataList();
        const precision = chartStore.getPrecision();
        const locale = chartStore.getLocale();
        const customApi = chartStore.getCustomApi();
        const thousandsSeparator = chartStore.getThousandsSeparator();
        const decimalFoldThreshold = chartStore.getDecimalFoldThreshold();
        const activeIcon = chartStore.getTooltipStore().getActiveIcon();
        const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
        const dateTimeFormat = chartStore.getTimeScaleStore().getDateTimeFormat();
        const styles = chartStore.getStyles();
        const candleStyles = styles.candle;
        const indicatorStyles = styles.indicator;
        if (
          candleStyles.tooltip.showType === exports.TooltipShowType.Rect &&
          indicatorStyles.tooltip.showType === exports.TooltipShowType.Rect
        ) {
          var isDrawCandleTooltip = this.isDrawTooltip(crosshair, candleStyles.tooltip);
          var isDrawIndicatorTooltip = this.isDrawTooltip(crosshair, indicatorStyles.tooltip);
          this._drawRectTooltip(
            ctx,
            dataList,
            indicators,
            bounding,
            yAxisBounding,
            crosshair,
            precision,
            dateTimeFormat,
            locale,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            isDrawCandleTooltip,
            isDrawIndicatorTooltip,
            candleStyles.tooltip.offsetTop,
            styles
          );
        } else if (
          candleStyles.tooltip.showType === exports.TooltipShowType.Standard &&
          indicatorStyles.tooltip.showType === exports.TooltipShowType.Standard
        ) {
          const _a = candleStyles.tooltip;
          var offsetLeft = _a.offsetLeft;
          var offsetTop = _a.offsetTop;
          var offsetRight = _a.offsetRight;
          var maxWidth = bounding.width - offsetRight;
          const top_1 = this._drawCandleStandardTooltip(
            ctx,
            dataList,
            paneId,
            crosshair,
            activeIcon,
            precision,
            dateTimeFormat,
            locale,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            offsetLeft,
            offsetTop,
            maxWidth,
            candleStyles
          );
          this.drawIndicatorTooltip(
            ctx,
            paneId,
            dataList,
            crosshair,
            activeIcon,
            indicators,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            offsetLeft,
            top_1,
            maxWidth,
            indicatorStyles
          );
        } else if (
          candleStyles.tooltip.showType === exports.TooltipShowType.Rect &&
          indicatorStyles.tooltip.showType === exports.TooltipShowType.Standard
        ) {
          const _b = candleStyles.tooltip;
          var offsetLeft = _b.offsetLeft;
          var offsetTop = _b.offsetTop;
          var offsetRight = _b.offsetRight;
          var maxWidth = bounding.width - offsetRight;
          const top_2 = this.drawIndicatorTooltip(
            ctx,
            paneId,
            dataList,
            crosshair,
            activeIcon,
            indicators,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            offsetLeft,
            offsetTop,
            maxWidth,
            indicatorStyles
          );
          var isDrawCandleTooltip = this.isDrawTooltip(crosshair, candleStyles.tooltip);
          this._drawRectTooltip(
            ctx,
            dataList,
            indicators,
            bounding,
            yAxisBounding,
            crosshair,
            precision,
            dateTimeFormat,
            locale,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            isDrawCandleTooltip,
            false,
            top_2,
            styles
          );
        } else {
          const _c = candleStyles.tooltip;
          var offsetLeft = _c.offsetLeft;
          var offsetTop = _c.offsetTop;
          var offsetRight = _c.offsetRight;
          var maxWidth = bounding.width - offsetRight;
          const top_3 = this._drawCandleStandardTooltip(
            ctx,
            dataList,
            paneId,
            crosshair,
            activeIcon,
            precision,
            dateTimeFormat,
            locale,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            offsetLeft,
            offsetTop,
            maxWidth,
            candleStyles
          );
          var isDrawIndicatorTooltip = this.isDrawTooltip(crosshair, indicatorStyles.tooltip);
          this._drawRectTooltip(
            ctx,
            dataList,
            indicators,
            bounding,
            yAxisBounding,
            crosshair,
            precision,
            dateTimeFormat,
            locale,
            customApi,
            thousandsSeparator,
            decimalFoldThreshold,
            false,
            isDrawIndicatorTooltip,
            top_3,
            styles
          );
        }
      }
    };
    CandleTooltipView.prototype._drawCandleStandardTooltip = function (
      ctx,
      dataList,
      paneId,
      crosshair,
      activeTooltipIcon,
      precision,
      dateTimeFormat,
      locale,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      left,
      top,
      maxWidth,
      styles
    ) {
      let _a;
      let _b;
      let _c;
      const tooltipStyles = styles.tooltip;
      const tooltipTextStyles = tooltipStyles.text;
      let prevRowHeight = 0;
      const coordinate = { x: left, y: top };
      if (this.isDrawTooltip(crosshair, tooltipStyles)) {
        const dataIndex = (_a = crosshair.dataIndex) !== null && _a !== void 0 ? _a : 0;
        const legends = this._getCandleTooltipLegends(
          {
            prev: (_b = dataList[dataIndex - 1]) !== null && _b !== void 0 ? _b : null,
            current: crosshair.kLineData,
            next: (_c = dataList[dataIndex + 1]) !== null && _c !== void 0 ? _c : null
          },
          precision,
          dateTimeFormat,
          locale,
          customApi,
          thousandsSeparator,
          decimalFoldThreshold,
          styles
        );
        const _d = __read(this.classifyTooltipIcons(tooltipStyles.icons), 3);
        const leftIcons = _d[0];
        const middleIcons = _d[1];
        const rightIcons = _d[2];
        prevRowHeight = this.drawStandardTooltipIcons(
          ctx,
          activeTooltipIcon,
          leftIcons,
          coordinate,
          paneId,
          '',
          left,
          prevRowHeight,
          maxWidth
        );
        prevRowHeight = this.drawStandardTooltipIcons(
          ctx,
          activeTooltipIcon,
          middleIcons,
          coordinate,
          paneId,
          '',
          left,
          prevRowHeight,
          maxWidth
        );
        if (legends.length > 0) {
          prevRowHeight = this.drawStandardTooltipLegends(
            ctx,
            legends,
            coordinate,
            left,
            prevRowHeight,
            maxWidth,
            tooltipTextStyles
          );
        }
        prevRowHeight = this.drawStandardTooltipIcons(
          ctx,
          activeTooltipIcon,
          rightIcons,
          coordinate,
          paneId,
          '',
          left,
          prevRowHeight,
          maxWidth
        );
      }
      return coordinate.y + prevRowHeight;
    };
    CandleTooltipView.prototype._drawRectTooltip = function (
      ctx,
      dataList,
      indicators,
      bounding,
      yAxisBounding,
      crosshair,
      precision,
      dateTimeFormat,
      locale,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      isDrawCandleTooltip,
      isDrawIndicatorTooltip,
      top,
      styles
    ) {
      const _this = this;
      let _a;
      let _b;
      let _c;
      let _d;
      let _e;
      const candleStyles = styles.candle;
      const indicatorStyles = styles.indicator;
      const candleTooltipStyles = candleStyles.tooltip;
      const indicatorTooltipStyles = indicatorStyles.tooltip;
      if (isDrawCandleTooltip || isDrawIndicatorTooltip) {
        const dataIndex = (_a = crosshair.dataIndex) !== null && _a !== void 0 ? _a : 0;
        const candleLegends = this._getCandleTooltipLegends(
          {
            prev: (_b = dataList[dataIndex - 1]) !== null && _b !== void 0 ? _b : null,
            current: crosshair.kLineData,
            next: (_c = dataList[dataIndex + 1]) !== null && _c !== void 0 ? _c : null
          },
          precision,
          dateTimeFormat,
          locale,
          customApi,
          thousandsSeparator,
          decimalFoldThreshold,
          candleStyles
        );
        const offsetLeft = candleTooltipStyles.offsetLeft;
        const offsetTop = candleTooltipStyles.offsetTop;
        const offsetRight = candleTooltipStyles.offsetRight;
        const offsetBottom = candleTooltipStyles.offsetBottom;
        const _f = candleTooltipStyles.text;
        const baseTextMarginLeft_1 = _f.marginLeft;
        const baseTextMarginRight_1 = _f.marginRight;
        const baseTextMarginTop_1 = _f.marginTop;
        const baseTextMarginBottom_1 = _f.marginBottom;
        const baseTextSize_1 = _f.size;
        const baseTextWeight_1 = _f.weight;
        const baseTextFamily_1 = _f.family;
        const _g = candleTooltipStyles.rect;
        const rectPosition = _g.position;
        const rectPaddingLeft = _g.paddingLeft;
        const rectPaddingRight_1 = _g.paddingRight;
        const rectPaddingTop = _g.paddingTop;
        const rectPaddingBottom = _g.paddingBottom;
        const rectOffsetLeft = _g.offsetLeft;
        const rectOffsetRight = _g.offsetRight;
        const rectOffsetTop = _g.offsetTop;
        const rectOffsetBottom = _g.offsetBottom;
        const rectBorderSize_1 = _g.borderSize;
        const rectBorderRadius = _g.borderRadius;
        const rectBorderColor = _g.borderColor;
        const rectBackgroundColor = _g.color;
        let maxTextWidth_1 = 0;
        let rectWidth_1 = 0;
        let rectHeight_1 = 0;
        if (isDrawCandleTooltip) {
          ctx.font = createFont(baseTextSize_1, baseTextWeight_1, baseTextFamily_1);
          candleLegends.forEach(function (data) {
            const title = data.title;
            const value = data.value;
            const text = ''.concat(title.text).concat(value.text);
            const labelWidth = ctx.measureText(text).width + baseTextMarginLeft_1 + baseTextMarginRight_1;
            maxTextWidth_1 = Math.max(maxTextWidth_1, labelWidth);
          });
          rectHeight_1 += (baseTextMarginBottom_1 + baseTextMarginTop_1 + baseTextSize_1) * candleLegends.length;
        }
        const _h = indicatorTooltipStyles.text;
        const indicatorTextMarginLeft_1 = _h.marginLeft;
        const indicatorTextMarginRight_1 = _h.marginRight;
        const indicatorTextMarginTop_1 = _h.marginTop;
        const indicatorTextMarginBottom_1 = _h.marginBottom;
        const indicatorTextSize_1 = _h.size;
        const indicatorTextWeight_1 = _h.weight;
        const indicatorTextFamily_1 = _h.family;
        const indicatorLegendsArray_1 = [];
        if (isDrawIndicatorTooltip) {
          ctx.font = createFont(indicatorTextSize_1, indicatorTextWeight_1, indicatorTextFamily_1);
          indicators.forEach(function (indicator) {
            let _a;
            const tooltipDataValues =
              (_a = _this.getIndicatorTooltipData(
                dataList,
                crosshair,
                indicator,
                customApi,
                thousandsSeparator,
                decimalFoldThreshold,
                indicatorStyles
              ).values) !== null && _a !== void 0
                ? _a
                : [];
            indicatorLegendsArray_1.push(tooltipDataValues);
            tooltipDataValues.forEach(function (data) {
              const title = data.title;
              const value = data.value;
              const text = ''.concat(title.text).concat(value.text);
              const textWidth = ctx.measureText(text).width + indicatorTextMarginLeft_1 + indicatorTextMarginRight_1;
              maxTextWidth_1 = Math.max(maxTextWidth_1, textWidth);
              rectHeight_1 += indicatorTextMarginTop_1 + indicatorTextMarginBottom_1 + indicatorTextSize_1;
            });
          });
        }
        rectWidth_1 += maxTextWidth_1;
        if (rectWidth_1 !== 0 && rectHeight_1 !== 0) {
          rectWidth_1 += rectBorderSize_1 * 2 + rectPaddingLeft + rectPaddingRight_1;
          rectHeight_1 += rectBorderSize_1 * 2 + rectPaddingTop + rectPaddingBottom;
          const centerX = bounding.width / 2;
          const isPointer =
            rectPosition === exports.CandleTooltipRectPosition.Pointer && crosshair.paneId === PaneIdConstants.CANDLE;
          const isLeft = ((_d = crosshair.realX) !== null && _d !== void 0 ? _d : 0) > centerX;
          let rectX_1 = 0;
          if (isPointer) {
            const realX = crosshair.realX;
            if (isLeft) {
              rectX_1 = realX - rectOffsetRight - rectWidth_1;
            } else {
              rectX_1 = realX + rectOffsetLeft;
            }
          } else if (isLeft) {
            rectX_1 = rectOffsetLeft + offsetLeft;
            if (styles.yAxis.inside && styles.yAxis.position === exports.YAxisPosition.Left) {
              rectX_1 += yAxisBounding.width;
            }
          } else {
            rectX_1 = bounding.width - rectOffsetRight - rectWidth_1 - offsetRight;
            if (styles.yAxis.inside && styles.yAxis.position === exports.YAxisPosition.Right) {
              rectX_1 -= yAxisBounding.width;
            }
          }
          let rectY = top + rectOffsetTop;
          if (isPointer) {
            const y = crosshair.y;
            rectY = y - rectHeight_1 / 2;
            if (rectY + rectHeight_1 > bounding.height - rectOffsetBottom - offsetBottom) {
              rectY = bounding.height - rectOffsetBottom - rectHeight_1 - offsetBottom;
            }
            if (rectY < top + rectOffsetTop) {
              rectY = top + rectOffsetTop + offsetTop;
            }
          }
          (_e = this.createFigure({
            name: 'rect',
            attrs: {
              x: rectX_1,
              y: rectY,
              width: rectWidth_1,
              height: rectHeight_1
            },
            styles: {
              style: exports.PolygonType.StrokeFill,
              color: rectBackgroundColor,
              borderColor: rectBorderColor,
              borderSize: rectBorderSize_1,
              borderRadius: rectBorderRadius
            }
          })) === null || _e === void 0
            ? void 0
            : _e.draw(ctx);
          const candleTextX_1 = rectX_1 + rectBorderSize_1 + rectPaddingLeft + baseTextMarginLeft_1;
          let textY_1 = rectY + rectBorderSize_1 + rectPaddingTop;
          if (isDrawCandleTooltip) {
            // render candle texts
            candleLegends.forEach(function (data) {
              let _a;
              let _b;
              textY_1 += baseTextMarginTop_1;
              const title = data.title;
              (_a = _this.createFigure({
                name: 'text',
                attrs: {
                  x: candleTextX_1,
                  y: textY_1,
                  text: title.text
                },
                styles: {
                  color: title.color,
                  size: baseTextSize_1,
                  family: baseTextFamily_1,
                  weight: baseTextWeight_1
                }
              })) === null || _a === void 0
                ? void 0
                : _a.draw(ctx);
              const value = data.value;
              (_b = _this.createFigure({
                name: 'text',
                attrs: {
                  x: rectX_1 + rectWidth_1 - rectBorderSize_1 - baseTextMarginRight_1 - rectPaddingRight_1,
                  y: textY_1,
                  text: value.text,
                  align: 'right'
                },
                styles: {
                  color: value.color,
                  size: baseTextSize_1,
                  family: baseTextFamily_1,
                  weight: baseTextWeight_1
                }
              })) === null || _b === void 0
                ? void 0
                : _b.draw(ctx);
              textY_1 += baseTextSize_1 + baseTextMarginBottom_1;
            });
          }
          if (isDrawIndicatorTooltip) {
            // render indicator texts
            const indicatorTextX_1 = rectX_1 + rectBorderSize_1 + rectPaddingLeft + indicatorTextMarginLeft_1;
            indicatorLegendsArray_1.forEach(function (legends) {
              legends.forEach(function (data) {
                let _a;
                let _b;
                textY_1 += indicatorTextMarginTop_1;
                const title = data.title;
                const value = data.value;
                (_a = _this.createFigure({
                  name: 'text',
                  attrs: {
                    x: indicatorTextX_1,
                    y: textY_1,
                    text: title.text
                  },
                  styles: {
                    color: title.color,
                    size: indicatorTextSize_1,
                    family: indicatorTextFamily_1,
                    weight: indicatorTextWeight_1
                  }
                })) === null || _a === void 0
                  ? void 0
                  : _a.draw(ctx);
                (_b = _this.createFigure({
                  name: 'text',
                  attrs: {
                    x: rectX_1 + rectWidth_1 - rectBorderSize_1 - indicatorTextMarginRight_1 - rectPaddingRight_1,
                    y: textY_1,
                    text: value.text,
                    align: 'right'
                  },
                  styles: {
                    color: value.color,
                    size: indicatorTextSize_1,
                    family: indicatorTextFamily_1,
                    weight: indicatorTextWeight_1
                  }
                })) === null || _b === void 0
                  ? void 0
                  : _b.draw(ctx);
                textY_1 += indicatorTextSize_1 + indicatorTextMarginBottom_1;
              });
            });
          }
        }
      }
    };
    CandleTooltipView.prototype._getCandleTooltipLegends = function (
      data,
      precision,
      dateTimeFormat,
      locale,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      styles
    ) {
      let _a;
      let _b;
      let _c;
      let _d;
      let _e;
      const tooltipStyles = styles.tooltip;
      const textColor = tooltipStyles.text.color;
      const current = data.current;
      const prevClose =
        (_b = (_a = data.prev) === null || _a === void 0 ? void 0 : _a.close) !== null && _b !== void 0
          ? _b
          : current.close;
      const changeValue = current.close - prevClose;
      const pricePrecision = precision.price;
      const volumePrecision = precision.volume;
      const mapping = {
        '{time}': customApi.formatDate(
          dateTimeFormat,
          current.timestamp,
          'YYYY-MM-DD HH:mm',
          exports.FormatDateType.Tooltip
        ),
        '{open}': formatFoldDecimal(
          formatThousands(formatPrecision(current.open, pricePrecision), thousandsSeparator),
          decimalFoldThreshold
        ),
        '{high}': formatFoldDecimal(
          formatThousands(formatPrecision(current.high, pricePrecision), thousandsSeparator),
          decimalFoldThreshold
        ),
        '{low}': formatFoldDecimal(
          formatThousands(formatPrecision(current.low, pricePrecision), thousandsSeparator),
          decimalFoldThreshold
        ),
        '{close}': formatFoldDecimal(
          formatThousands(formatPrecision(current.close, pricePrecision), thousandsSeparator),
          decimalFoldThreshold
        ),
        '{volume}': formatFoldDecimal(
          formatThousands(
            customApi.formatBigNumber(
              formatPrecision(
                (_c = current.volume) !== null && _c !== void 0 ? _c : tooltipStyles.defaultValue,
                volumePrecision
              )
            ),
            thousandsSeparator
          ),
          decimalFoldThreshold
        ),
        '{turnover}': formatFoldDecimal(
          formatThousands(
            formatPrecision(
              (_d = current.turnover) !== null && _d !== void 0 ? _d : tooltipStyles.defaultValue,
              pricePrecision
            ),
            thousandsSeparator
          ),
          decimalFoldThreshold
        ),
        '{change}':
          prevClose === 0
            ? tooltipStyles.defaultValue
            : ''.concat(formatThousands(formatPrecision((changeValue / prevClose) * 100), thousandsSeparator), '%')
      };
      const legends =
        (_e = isFunction(tooltipStyles.custom) ? tooltipStyles.custom(data, styles) : tooltipStyles.custom) !== null &&
        _e !== void 0
          ? _e
          : [];
      return legends.map(function (_a) {
        let _b;
        const title = _a.title;
        const value = _a.value;
        let t = { text: '', color: '' };
        if (isObject(title)) {
          t = { ...title };
        } else {
          t.text = title;
          t.color = textColor;
        }
        t.text = i18n(t.text, locale);
        let v = { text: tooltipStyles.defaultValue, color: '' };
        if (isObject(value)) {
          v = { ...value };
        } else {
          v.text = value;
          v.color = textColor;
        }
        const match = v.text.match(/{(\S*)}/);
        if (match !== null && match.length > 1) {
          const key = '{'.concat(match[1], '}');
          v.text = v.text.replace(key, (_b = mapping[key]) !== null && _b !== void 0 ? _b : tooltipStyles.defaultValue);
          if (key === '{change}') {
            v.color =
              changeValue === 0
                ? styles.priceMark.last.noChangeColor
                : changeValue > 0
                  ? styles.priceMark.last.upColor
                  : styles.priceMark.last.downColor;
          }
        }
        return { title: t, value: v };
      });
    };
    return CandleTooltipView;
  })(IndicatorTooltipView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleWidget = /** @class */ (function (_super) {
    __extends(CandleWidget, _super);
    function CandleWidget(rootContainer, pane) {
      const _this = _super.call(this, rootContainer, pane) || this;
      _this._candleBarView = new CandleBarView(_this);
      _this._candleAreaView = new CandleAreaView(_this);
      _this._candleHighLowPriceView = new CandleHighLowPriceView(_this);
      _this._candleLastPriceLineView = new CandleLastPriceView(_this);
      _this.addChild(_this._candleBarView);
      return _this;
    }
    CandleWidget.prototype.updateMainContent = function (ctx) {
      const candleStyles = this.getPane().getChart().getStyles().candle;
      if (candleStyles.type !== exports.CandleType.Area) {
        this._candleBarView.draw(ctx);
        this._candleHighLowPriceView.draw(ctx);
        this._candleAreaView.stopAnimation();
      } else {
        this._candleAreaView.draw(ctx);
      }
      this._candleLastPriceLineView.draw(ctx);
    };
    CandleWidget.prototype.createTooltipView = function () {
      return new CandleTooltipView(this);
    };
    return CandleWidget;
  })(IndicatorWidget);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const AxisView = /** @class */ (function (_super) {
    __extends(AxisView, _super);
    function AxisView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    AxisView.prototype.drawImp = function (ctx) {
      const _this = this;
      let _a;
      let _b;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const axis = pane.getAxisComponent();
      const styles = this.getAxisStyles(pane.getChart().getStyles());
      if (styles.show) {
        if (styles.axisLine.show) {
          (_a = this.createFigure({
            name: 'line',
            attrs: this.createAxisLine(bounding, styles),
            styles: styles.axisLine
          })) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
        }
        const ticks = axis.getTicks();
        if (styles.tickLine.show) {
          const lines = this.createTickLines(ticks, bounding, styles);
          lines.forEach(function (line) {
            let _a;
            (_a = _this.createFigure({
              name: 'line',
              attrs: line,
              styles: styles.tickLine
            })) === null || _a === void 0
              ? void 0
              : _a.draw(ctx);
          });
        }
        if (styles.tickText.show) {
          const texts = this.createTickTexts(ticks, bounding, styles);
          (_b = this.createFigure({
            name: 'text',
            attrs: texts,
            styles: styles.tickText
          })) === null || _b === void 0
            ? void 0
            : _b.draw(ctx);
        }
      }
    };
    return AxisView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const YAxisView = /** @class */ (function (_super) {
    __extends(YAxisView, _super);
    function YAxisView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    YAxisView.prototype.getAxisStyles = function (styles) {
      return styles.yAxis;
    };
    YAxisView.prototype.createAxisLine = function (bounding, styles) {
      const yAxis = this.getWidget().getPane().getAxisComponent();
      const size = styles.axisLine.size;
      let x;
      if (yAxis.isFromZero()) {
        x = 0;
      } else {
        x = bounding.width - size;
      }
      return {
        coordinates: [
          { x, y: 0 },
          { x, y: bounding.height }
        ]
      };
    };
    YAxisView.prototype.createTickLines = function (ticks, bounding, styles) {
      const yAxis = this.getWidget().getPane().getAxisComponent();
      const axisLineStyles = styles.axisLine;
      const tickLineStyles = styles.tickLine;
      let startX = 0;
      let endX = 0;
      if (yAxis.isFromZero()) {
        startX = 0;
        if (axisLineStyles.show) {
          startX += axisLineStyles.size;
        }
        endX = startX + tickLineStyles.length;
      } else {
        startX = bounding.width;
        if (axisLineStyles.show) {
          startX -= axisLineStyles.size;
        }
        endX = startX - tickLineStyles.length;
      }
      return ticks.map(function (tick) {
        return {
          coordinates: [
            { x: startX, y: tick.coord },
            { x: endX, y: tick.coord }
          ]
        };
      });
    };
    YAxisView.prototype.createTickTexts = function (ticks, bounding, styles) {
      const yAxis = this.getWidget().getPane().getAxisComponent();
      const axisLineStyles = styles.axisLine;
      const tickLineStyles = styles.tickLine;
      const tickTextStyles = styles.tickText;
      let x = 0;
      if (yAxis.isFromZero()) {
        x = tickTextStyles.marginStart;
        if (axisLineStyles.show) {
          x += axisLineStyles.size;
        }
        if (tickLineStyles.show) {
          x += tickLineStyles.length;
        }
      } else {
        x = bounding.width - tickTextStyles.marginEnd;
        if (axisLineStyles.show) {
          x -= axisLineStyles.size;
        }
        if (tickLineStyles.show) {
          x -= tickLineStyles.length;
        }
      }
      const textAlign = this.getWidget().getPane().getAxisComponent().isFromZero() ? 'left' : 'right';
      return ticks.map(function (tick) {
        return {
          x,
          y: tick.coord,
          text: tick.text,
          align: textAlign,
          baseline: 'middle'
        };
      });
    };
    return YAxisView;
  })(AxisView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandleLastPriceLabelView = /** @class */ (function (_super) {
    __extends(CandleLastPriceLabelView, _super);
    function CandleLastPriceLabelView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CandleLastPriceLabelView.prototype.drawImp = function (ctx) {
      let _a;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const chartStore = pane.getChart().getChartStore();
      const priceMarkStyles = chartStore.getStyles().candle.priceMark;
      const lastPriceMarkStyles = priceMarkStyles.last;
      const lastPriceMarkTextStyles = lastPriceMarkStyles.text;
      if (priceMarkStyles.show && lastPriceMarkStyles.show && lastPriceMarkTextStyles.show) {
        const precision = chartStore.getPrecision();
        const yAxis = pane.getAxisComponent();
        const dataList = chartStore.getDataList();
        const data = dataList[dataList.length - 1];
        if (isValid(data)) {
          const close_1 = data.close;
          const open_1 = data.open;
          const priceY = yAxis.convertToNicePixel(close_1);
          let backgroundColor = void 0;
          if (close_1 > open_1) {
            backgroundColor = lastPriceMarkStyles.upColor;
          } else if (close_1 < open_1) {
            backgroundColor = lastPriceMarkStyles.downColor;
          } else {
            backgroundColor = lastPriceMarkStyles.noChangeColor;
          }
          let text = void 0;
          if (yAxis.getType() === exports.YAxisType.Percentage) {
            const fromData = chartStore.getVisibleFirstData();
            const fromClose = fromData.close;
            text = ''.concat((((close_1 - fromClose) / fromClose) * 100).toFixed(2), '%');
          } else {
            text = formatPrecision(close_1, precision.price);
          }
          text = formatFoldDecimal(
            formatThousands(text, chartStore.getThousandsSeparator()),
            chartStore.getDecimalFoldThreshold()
          );
          let x = void 0;
          let textAlgin = void 0;
          if (yAxis.isFromZero()) {
            x = 0;
            textAlgin = 'left';
          } else {
            x = bounding.width;
            textAlgin = 'right';
          }
          (_a = this.createFigure({
            name: 'text',
            attrs: {
              x,
              y: priceY,
              text,
              align: textAlgin,
              baseline: 'middle'
            },
            styles: { ...lastPriceMarkTextStyles, backgroundColor }
          })) === null || _a === void 0
            ? void 0
            : _a.draw(ctx);
        }
      }
    };
    return CandleLastPriceLabelView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorLastValueView = /** @class */ (function (_super) {
    __extends(IndicatorLastValueView, _super);
    function IndicatorLastValueView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    IndicatorLastValueView.prototype.drawImp = function (ctx) {
      const _this = this;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const chartStore = pane.getChart().getChartStore();
      const customApi = chartStore.getCustomApi();
      const defaultStyles = chartStore.getStyles().indicator;
      const lastValueMarkStyles = defaultStyles.lastValueMark;
      const lastValueMarkTextStyles = lastValueMarkStyles.text;
      if (lastValueMarkStyles.show) {
        const yAxis_1 = pane.getAxisComponent();
        const dataList_1 = chartStore.getDataList();
        const dataIndex_1 = dataList_1.length - 1;
        const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
        const thousandsSeparator_1 = chartStore.getThousandsSeparator();
        const decimalFoldThreshold_1 = chartStore.getDecimalFoldThreshold();
        indicators.forEach(function (indicator) {
          const result = indicator.result;
          const indicatorData = result[dataIndex_1];
          if (isValid(indicatorData) && indicator.visible) {
            const precision_1 = indicator.precision;
            eachFigures(dataList_1, indicator, dataIndex_1, defaultStyles, function (figure, figureStyles) {
              let _a;
              const value = indicatorData[figure.key];
              if (isNumber(value)) {
                const y = yAxis_1.convertToNicePixel(value);
                let text = formatPrecision(value, precision_1);
                if (indicator.shouldFormatBigNumber) {
                  text = customApi.formatBigNumber(text);
                }
                text = formatFoldDecimal(formatThousands(text, thousandsSeparator_1), decimalFoldThreshold_1);
                let x = void 0;
                let textAlign = void 0;
                if (yAxis_1.isFromZero()) {
                  x = 0;
                  textAlign = 'left';
                } else {
                  x = bounding.width;
                  textAlign = 'right';
                }
                (_a = _this.createFigure({
                  name: 'text',
                  attrs: {
                    x,
                    y,
                    text,
                    align: textAlign,
                    baseline: 'middle'
                  },
                  styles: { ...lastValueMarkTextStyles, backgroundColor: figureStyles.color }
                })) === null || _a === void 0
                  ? void 0
                  : _a.draw(ctx);
              }
            });
          }
        });
      }
    };
    return IndicatorLastValueView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const OverlayYAxisView = /** @class */ (function (_super) {
    __extends(OverlayYAxisView, _super);
    function OverlayYAxisView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    OverlayYAxisView.prototype.coordinateToPointTimestampDataIndexFlag = function () {
      return false;
    };
    OverlayYAxisView.prototype.drawDefaultFigures = function (
      ctx,
      overlay,
      coordinates,
      bounding,
      precision,
      dateTimeFormat,
      customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      defaultStyles,
      xAxis,
      yAxis,
      _hoverInstanceInfo,
      clickInstanceInfo
    ) {
      this.drawFigures(
        ctx,
        overlay,
        this.getDefaultFigures(
          overlay,
          coordinates,
          bounding,
          precision,
          dateTimeFormat,
          customApi,
          thousandsSeparator,
          decimalFoldThreshold,
          xAxis,
          yAxis,
          clickInstanceInfo
        ),
        defaultStyles
      );
    };
    OverlayYAxisView.prototype.getDefaultFigures = function (
      overlay,
      coordinates,
      bounding,
      precision,
      _dateTimeFormat,
      _customApi,
      thousandsSeparator,
      decimalFoldThreshold,
      _xAxis,
      yAxis,
      clickInstanceInfo
    ) {
      let _a;
      let _b;
      const figures = [];
      if (
        overlay.needDefaultYAxisFigure &&
        overlay.id === ((_a = clickInstanceInfo.instance) === null || _a === void 0 ? void 0 : _a.id) &&
        clickInstanceInfo.paneId === this.getWidget().getPane().getId()
      ) {
        let topY_1 = Number.MAX_SAFE_INTEGER;
        let bottomY_1 = Number.MIN_SAFE_INTEGER;
        const isFromZero =
          (_b = yAxis === null || yAxis === void 0 ? void 0 : yAxis.isFromZero()) !== null && _b !== void 0
            ? _b
            : false;
        let textAlign_1;
        let x_1;
        if (isFromZero) {
          textAlign_1 = 'left';
          x_1 = 0;
        } else {
          textAlign_1 = 'right';
          x_1 = bounding.width;
        }
        coordinates.forEach(function (coordinate, index) {
          const point = overlay.points[index];
          if (isNumber(point.value)) {
            topY_1 = Math.min(topY_1, coordinate.y);
            bottomY_1 = Math.max(bottomY_1, coordinate.y);
            const text = formatFoldDecimal(
              formatThousands(formatPrecision(point.value, precision.price), thousandsSeparator),
              decimalFoldThreshold
            );
            figures.push({
              type: 'text',
              attrs: { x: x_1, y: coordinate.y, text, align: textAlign_1, baseline: 'middle' },
              ignoreEvent: true
            });
          }
        });
        if (coordinates.length > 1) {
          figures.unshift({
            type: 'rect',
            attrs: { x: 0, y: topY_1, width: bounding.width, height: bottomY_1 - topY_1 },
            ignoreEvent: true
          });
        }
      }
      return figures;
    };
    OverlayYAxisView.prototype.getFigures = function (
      overlay,
      coordinates,
      bounding,
      barSpace,
      precision,
      thousandsSeparator,
      decimalFoldThreshold,
      dateTimeFormat,
      defaultStyles,
      xAxis,
      yAxis
    ) {
      let _a;
      let _b;
      return (_b =
        (_a = overlay.createYAxisFigures) === null || _a === void 0
          ? void 0
          : _a.call(overlay, {
              overlay,
              coordinates,
              bounding,
              barSpace,
              precision,
              thousandsSeparator,
              decimalFoldThreshold,
              dateTimeFormat,
              defaultStyles,
              xAxis,
              yAxis
            })) !== null && _b !== void 0
        ? _b
        : [];
    };
    return OverlayYAxisView;
  })(OverlayView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CrosshairHorizontalLabelView = /** @class */ (function (_super) {
    __extends(CrosshairHorizontalLabelView, _super);
    function CrosshairHorizontalLabelView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CrosshairHorizontalLabelView.prototype.drawImp = function (ctx) {
      let _a;
      const widget = this.getWidget();
      const pane = widget.getPane();
      const bounding = widget.getBounding();
      const chartStore = widget.getPane().getChart().getChartStore();
      const crosshair = chartStore.getTooltipStore().getCrosshair();
      const styles = chartStore.getStyles().crosshair;
      if (isString(crosshair.paneId) && this.compare(crosshair, pane.getId())) {
        if (styles.show) {
          const directionStyles = this.getDirectionStyles(styles);
          const textStyles = directionStyles.text;
          if (directionStyles.show && textStyles.show) {
            const axis = pane.getAxisComponent();
            const text = this.getText(crosshair, chartStore, axis);
            ctx.font = createFont(textStyles.size, textStyles.weight, textStyles.family);
            (_a = this.createFigure({
              name: 'text',
              attrs: this.getTextAttrs(text, ctx.measureText(text).width, crosshair, bounding, axis, textStyles),
              styles: textStyles
            })) === null || _a === void 0
              ? void 0
              : _a.draw(ctx);
          }
        }
      }
    };
    CrosshairHorizontalLabelView.prototype.compare = function (crosshair, paneId) {
      return crosshair.paneId === paneId;
    };
    CrosshairHorizontalLabelView.prototype.getDirectionStyles = function (styles) {
      return styles.horizontal;
    };
    CrosshairHorizontalLabelView.prototype.getText = function (crosshair, chartStore, axis) {
      const yAxis = axis;
      const value = axis.convertFromPixel(crosshair.y);
      let text;
      if (yAxis.getType() === exports.YAxisType.Percentage) {
        const fromData = chartStore.getVisibleFirstData();
        text = ''.concat((((value - fromData.close) / fromData.close) * 100).toFixed(2), '%');
      } else {
        const indicators = chartStore.getIndicatorStore().getInstances(crosshair.paneId);
        let precision_1 = 0;
        let shouldFormatBigNumber_1 = false;
        if (yAxis.isInCandle()) {
          precision_1 = chartStore.getPrecision().price;
        } else {
          indicators.forEach(function (indicator) {
            precision_1 = Math.max(indicator.precision, precision_1);
            if (!shouldFormatBigNumber_1) {
              shouldFormatBigNumber_1 = indicator.shouldFormatBigNumber;
            }
          });
        }
        text = formatPrecision(value, precision_1);
        if (shouldFormatBigNumber_1) {
          text = chartStore.getCustomApi().formatBigNumber(text);
        }
      }
      return formatFoldDecimal(
        formatThousands(text, chartStore.getThousandsSeparator()),
        chartStore.getDecimalFoldThreshold()
      );
    };
    CrosshairHorizontalLabelView.prototype.getTextAttrs = function (
      text,
      _textWidth,
      crosshair,
      bounding,
      axis,
      _styles
    ) {
      const yAxis = axis;
      let x;
      let textAlign;
      if (yAxis.isFromZero()) {
        x = 0;
        textAlign = 'left';
      } else {
        x = bounding.width;
        textAlign = 'right';
      }
      return { x, y: crosshair.y, text, align: textAlign, baseline: 'middle' };
    };
    return CrosshairHorizontalLabelView;
  })(View);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const YAxisWidget = /** @class */ (function (_super) {
    __extends(YAxisWidget, _super);
    function YAxisWidget(rootContainer, pane) {
      const _this = _super.call(this, rootContainer, pane) || this;
      _this._yAxisView = new YAxisView(_this);
      _this._candleLastPriceLabelView = new CandleLastPriceLabelView(_this);
      _this._indicatorLastValueView = new IndicatorLastValueView(_this);
      _this._overlayYAxisView = new OverlayYAxisView(_this);
      _this._crosshairHorizontalLabelView = new CrosshairHorizontalLabelView(_this);
      _this.getContainer().style.cursor = 'ns-resize';
      _this.addChild(_this._overlayYAxisView);
      return _this;
    }
    YAxisWidget.prototype.getName = function () {
      return WidgetNameConstants.Y_AXIS;
    };
    YAxisWidget.prototype.updateMain = function (ctx) {
      this._yAxisView.draw(ctx);
      if (this.getPane().getAxisComponent().isInCandle()) {
        this._candleLastPriceLabelView.draw(ctx);
      }
      this._indicatorLastValueView.draw(ctx);
    };
    YAxisWidget.prototype.updateOverlay = function (ctx) {
      this._overlayYAxisView.draw(ctx);
      this._crosshairHorizontalLabelView.draw(ctx);
    };
    return YAxisWidget;
  })(DrawWidget);

  const AxisImp = /** @class */ (function () {
    function AxisImp(parent) {
      this._range = { from: 0, to: 0, range: 0, realFrom: 0, realTo: 0, realRange: 0 };
      this._prevRange = { from: 0, to: 0, range: 0, realFrom: 0, realTo: 0, realRange: 0 };
      this._ticks = [];
      this._autoCalcTickFlag = true;
      this._parent = parent;
    }
    AxisImp.prototype.getParent = function () {
      return this._parent;
    };
    AxisImp.prototype.buildTicks = function (force) {
      if (this._autoCalcTickFlag) {
        this._range = this.calcRange();
      }
      if (this._prevRange.from !== this._range.from || this._prevRange.to !== this._range.to || force) {
        this._prevRange = this._range;
        const defaultTicks = this.optimalTicks(this._calcTicks());
        this._ticks = this.createTicks({
          range: this._range,
          bounding: this.getSelfBounding(),
          defaultTicks
        });
        return true;
      }
      return false;
    };
    AxisImp.prototype.getTicks = function () {
      return this._ticks;
    };
    AxisImp.prototype.getScrollZoomEnabled = function () {
      let _a;
      return (_a = this.getParent().getOptions().axisOptions.scrollZoomEnabled) !== null && _a !== void 0 ? _a : true;
    };
    AxisImp.prototype.setRange = function (range) {
      this._autoCalcTickFlag = false;
      this._range = range;
    };
    AxisImp.prototype.getRange = function () {
      return this._range;
    };
    AxisImp.prototype.setAutoCalcTickFlag = function (flag) {
      this._autoCalcTickFlag = flag;
    };
    AxisImp.prototype.getAutoCalcTickFlag = function () {
      return this._autoCalcTickFlag;
    };
    AxisImp.prototype._calcTicks = function () {
      const _a = this._range;
      const realFrom = _a.realFrom;
      const realTo = _a.realTo;
      const realRange = _a.realRange;
      const ticks = [];
      if (realRange >= 0) {
        const _b = __read(this._calcTickInterval(realRange), 2);
        const interval = _b[0];
        const precision = _b[1];
        const first = round(Math.ceil(realFrom / interval) * interval, precision);
        const last = round(Math.floor(realTo / interval) * interval, precision);
        let n = 0;
        let f = first;
        if (interval !== 0) {
          while (f <= last) {
            const v = f.toFixed(precision);
            ticks[n] = { text: v, coord: 0, value: v };
            ++n;
            f += interval;
          }
        }
      }
      return ticks;
    };
    AxisImp.prototype._calcTickInterval = function (range) {
      const interval = nice(range / 8.0);
      const precision = getPrecision(interval);
      return [interval, precision];
    };
    return AxisImp;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const YAxisImp = /** @class */ (function (_super) {
    __extends(YAxisImp, _super);
    function YAxisImp() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    YAxisImp.prototype.calcRange = function () {
      let _a;
      let _b;
      let _c;
      let _d;
      const parent = this.getParent();
      const chart = parent.getChart();
      const chartStore = chart.getChartStore();
      let min = Number.MAX_SAFE_INTEGER;
      let max = Number.MIN_SAFE_INTEGER;
      const figuresResultList = [];
      let shouldOhlc = false;
      let specifyMin = Number.MAX_SAFE_INTEGER;
      let specifyMax = Number.MIN_SAFE_INTEGER;
      let indicatorPrecision = Number.MAX_SAFE_INTEGER;
      const indicators = chartStore.getIndicatorStore().getInstances(parent.getId());
      indicators.forEach(function (indicator) {
        let _a;
        let _b;
        let _c;
        if (!shouldOhlc) {
          shouldOhlc = (_a = indicator.shouldOhlc) !== null && _a !== void 0 ? _a : false;
        }
        indicatorPrecision = Math.min(indicatorPrecision, indicator.precision);
        if (isNumber(indicator.minValue)) {
          specifyMin = Math.min(specifyMin, indicator.minValue);
        }
        if (isNumber(indicator.maxValue)) {
          specifyMax = Math.max(specifyMax, indicator.maxValue);
        }
        figuresResultList.push({
          figures: (_b = indicator.figures) !== null && _b !== void 0 ? _b : [],
          result: (_c = indicator.result) !== null && _c !== void 0 ? _c : []
        });
      });
      let precision = 4;
      const inCandle = this.isInCandle();
      if (inCandle) {
        const pricePrecision = chartStore.getPrecision().price;
        if (indicatorPrecision !== Number.MAX_SAFE_INTEGER) {
          precision = Math.min(indicatorPrecision, pricePrecision);
        } else {
          precision = pricePrecision;
        }
      } else if (indicatorPrecision !== Number.MAX_SAFE_INTEGER) {
        precision = indicatorPrecision;
      }
      const visibleDataList = chartStore.getVisibleDataList();
      const candleStyles = chart.getStyles().candle;
      const isArea = candleStyles.type === exports.CandleType.Area;
      const areaValueKey = candleStyles.area.value;
      const shouldCompareHighLow = (inCandle && !isArea) || (!inCandle && shouldOhlc);
      visibleDataList.forEach(function (_a) {
        const dataIndex = _a.dataIndex;
        const data = _a.data;
        if (isValid(data)) {
          if (shouldCompareHighLow) {
            min = Math.min(min, data.low);
            max = Math.max(max, data.high);
          }
          if (inCandle && isArea) {
            const value = data[areaValueKey];
            if (isNumber(value)) {
              min = Math.min(min, value);
              max = Math.max(max, value);
            }
          }
        }
        figuresResultList.forEach(function (_a) {
          let _b;
          const figures = _a.figures;
          const result = _a.result;
          const indicatorData = (_b = result[dataIndex]) !== null && _b !== void 0 ? _b : {};
          figures.forEach(function (figure) {
            const value = indicatorData[figure.key];
            if (isNumber(value)) {
              min = Math.min(min, value);
              max = Math.max(max, value);
            }
          });
        });
      });
      if (min !== Number.MAX_SAFE_INTEGER && max !== Number.MIN_SAFE_INTEGER) {
        min = Math.min(specifyMin, min);
        max = Math.max(specifyMax, max);
      } else {
        min = 0;
        max = 10;
      }
      const type = this.getType();
      let dif;
      switch (type) {
        case exports.YAxisType.Percentage: {
          const fromData = chartStore.getVisibleFirstData();
          if (isValid(fromData) && isNumber(fromData.close)) {
            min = ((min - fromData.close) / fromData.close) * 100;
            max = ((max - fromData.close) / fromData.close) * 100;
          }
          dif = 10 ** -2;
          break;
        }
        case exports.YAxisType.Log: {
          min = log10(min);
          max = log10(max);
          dif = 0.05 * index10(-precision);
          break;
        }
        default: {
          dif = index10(-precision);
        }
      }
      if (min === max || Math.abs(min - max) < dif) {
        const minCheck = specifyMin === min;
        const maxCheck = specifyMax === max;
        min = minCheck ? min : maxCheck ? min - 8 * dif : min - 4 * dif;
        max = maxCheck ? max : minCheck ? max + 8 * dif : max + 4 * dif;
      }
      const height =
        (_b = (_a = this.getParent().getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding().height) !==
          null && _b !== void 0
          ? _b
          : 0;
      const paneGap = parent.getOptions().gap;
      let topRate =
        (_c = paneGap === null || paneGap === void 0 ? void 0 : paneGap.top) !== null && _c !== void 0 ? _c : 0.2;
      if (topRate >= 1) {
        topRate /= height;
      }
      let bottomRate =
        (_d = paneGap === null || paneGap === void 0 ? void 0 : paneGap.bottom) !== null && _d !== void 0 ? _d : 0.1;
      if (bottomRate >= 1) {
        bottomRate /= height;
      }
      let range = Math.abs(max - min);
      // gap
      min -= range * bottomRate;
      max += range * topRate;
      range = Math.abs(max - min);
      let realMin;
      let realMax;
      let realRange;
      if (type === exports.YAxisType.Log) {
        realMin = index10(min);
        realMax = index10(max);
        realRange = Math.abs(realMax - realMin);
      } else {
        realMin = min;
        realMax = max;
        realRange = range;
      }
      return {
        from: min,
        to: max,
        range,
        realFrom: realMin,
        realTo: realMax,
        realRange
      };
    };
    /**
     * 内部值转换成坐标
     * @param value
     * @return {number}
     * @private
     */
    YAxisImp.prototype._innerConvertToPixel = function (value) {
      let _a;
      let _b;
      const height =
        (_b = (_a = this.getParent().getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding().height) !==
          null && _b !== void 0
          ? _b
          : 0;
      const _c = this.getRange();
      const from = _c.from;
      const range = _c.range;
      const rate = (value - from) / range;
      return this.isReverse() ? Math.round(rate * height) : Math.round((1 - rate) * height);
    };
    /**
     * 是否是蜡烛图轴
     * @return {boolean}
     */
    YAxisImp.prototype.isInCandle = function () {
      return this.getParent().getId() === PaneIdConstants.CANDLE;
    };
    /**
     * y轴类型
     * @return {YAxisType}
     */
    YAxisImp.prototype.getType = function () {
      if (this.isInCandle()) {
        return this.getParent().getChart().getStyles().yAxis.type;
      }
      return exports.YAxisType.Normal;
    };
    YAxisImp.prototype.getPosition = function () {
      return this.getParent().getChart().getStyles().yAxis.position;
    };
    /**
     * 是否反转
     * @return {boolean}
     */
    YAxisImp.prototype.isReverse = function () {
      if (this.isInCandle()) {
        return this.getParent().getChart().getStyles().yAxis.reverse;
      }
      return false;
    };
    /**
     * 是否从y轴0开始
     * @return {boolean}
     */
    YAxisImp.prototype.isFromZero = function () {
      const yAxisStyles = this.getParent().getChart().getStyles().yAxis;
      const inside = yAxisStyles.inside;
      return (
        (yAxisStyles.position === exports.YAxisPosition.Left && inside) ||
        (yAxisStyles.position === exports.YAxisPosition.Right && !inside)
      );
    };
    YAxisImp.prototype.optimalTicks = function (ticks) {
      const _this = this;
      let _a;
      let _b;
      const pane = this.getParent();
      const height =
        (_b = (_a = pane.getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding().height) !== null &&
        _b !== void 0
          ? _b
          : 0;
      const chartStore = pane.getChart().getChartStore();
      const customApi = chartStore.getCustomApi();
      const optimalTicks = [];
      const type = this.getType();
      const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
      const thousandsSeparator = chartStore.getThousandsSeparator();
      const decimalFoldThreshold = chartStore.getDecimalFoldThreshold();
      let precision = 0;
      let shouldFormatBigNumber = false;
      if (this.isInCandle()) {
        precision = chartStore.getPrecision().price;
      } else {
        indicators.forEach(function (tech) {
          precision = Math.max(precision, tech.precision);
          if (!shouldFormatBigNumber) {
            shouldFormatBigNumber = tech.shouldFormatBigNumber;
          }
        });
      }
      const textHeight = chartStore.getStyles().xAxis.tickText.size;
      let validY;
      ticks.forEach(function (_a) {
        const value = _a.value;
        let v;
        let y = _this._innerConvertToPixel(+value);
        switch (type) {
          case exports.YAxisType.Percentage: {
            v = ''.concat(formatPrecision(value, 2), '%');
            break;
          }
          case exports.YAxisType.Log: {
            y = _this._innerConvertToPixel(log10(+value));
            v = formatPrecision(value, precision);
            break;
          }
          default: {
            v = formatPrecision(value, precision);
            if (shouldFormatBigNumber) {
              v = customApi.formatBigNumber(value);
            }
            break;
          }
        }
        v = formatFoldDecimal(formatThousands(v, thousandsSeparator), decimalFoldThreshold);
        const validYNumber = isNumber(validY);
        if (
          y > textHeight &&
          y < height - textHeight &&
          ((validYNumber && Math.abs(validY - y) > textHeight * 2) || !validYNumber)
        ) {
          optimalTicks.push({ text: v, coord: y, value });
          validY = y;
        }
      });
      return optimalTicks;
    };
    YAxisImp.prototype.getAutoSize = function () {
      const pane = this.getParent();
      const chart = pane.getChart();
      const styles = chart.getStyles();
      const yAxisStyles = styles.yAxis;
      const width = yAxisStyles.size;
      if (width !== 'auto') {
        return width;
      }
      const chartStore = chart.getChartStore();
      const customApi = chartStore.getCustomApi();
      let yAxisWidth = 0;
      if (yAxisStyles.show) {
        if (yAxisStyles.axisLine.show) {
          yAxisWidth += yAxisStyles.axisLine.size;
        }
        if (yAxisStyles.tickLine.show) {
          yAxisWidth += yAxisStyles.tickLine.length;
        }
        if (yAxisStyles.tickText.show) {
          let textWidth_1 = 0;
          this.getTicks().forEach(function (tick) {
            textWidth_1 = Math.max(
              textWidth_1,
              calcTextWidth(
                tick.text,
                yAxisStyles.tickText.size,
                yAxisStyles.tickText.weight,
                yAxisStyles.tickText.family
              )
            );
          });
          yAxisWidth += yAxisStyles.tickText.marginStart + yAxisStyles.tickText.marginEnd + textWidth_1;
        }
      }
      const crosshairStyles = styles.crosshair;
      let crosshairVerticalTextWidth = 0;
      if (crosshairStyles.show && crosshairStyles.horizontal.show && crosshairStyles.horizontal.text.show) {
        const indicators = chartStore.getIndicatorStore().getInstances(pane.getId());
        let techPrecision_1 = 0;
        let shouldFormatBigNumber_1 = false;
        indicators.forEach(function (tech) {
          techPrecision_1 = Math.max(tech.precision, techPrecision_1);
          if (!shouldFormatBigNumber_1) {
            shouldFormatBigNumber_1 = tech.shouldFormatBigNumber;
          }
        });
        let precision = 2;
        if (this.getType() !== exports.YAxisType.Percentage) {
          if (this.isInCandle()) {
            const pricePrecision = chartStore.getPrecision().price;
            const lastValueMarkStyles = styles.indicator.lastValueMark;
            if (lastValueMarkStyles.show && lastValueMarkStyles.text.show) {
              precision = Math.max(techPrecision_1, pricePrecision);
            } else {
              precision = pricePrecision;
            }
          } else {
            precision = techPrecision_1;
          }
        }
        let valueText = formatPrecision(this.getRange().to, precision);
        if (shouldFormatBigNumber_1) {
          valueText = customApi.formatBigNumber(valueText);
        }
        valueText = formatFoldDecimal(valueText, chartStore.getDecimalFoldThreshold());
        crosshairVerticalTextWidth +=
          crosshairStyles.horizontal.text.paddingLeft +
          crosshairStyles.horizontal.text.paddingRight +
          crosshairStyles.horizontal.text.borderSize * 2 +
          calcTextWidth(
            valueText,
            crosshairStyles.horizontal.text.size,
            crosshairStyles.horizontal.text.weight,
            crosshairStyles.horizontal.text.family
          );
      }
      return Math.max(yAxisWidth, crosshairVerticalTextWidth);
    };
    YAxisImp.prototype.getSelfBounding = function () {
      return this.getParent().getYAxisWidget().getBounding();
    };
    YAxisImp.prototype.convertFromPixel = function (pixel) {
      let _a;
      let _b;
      const height =
        (_b = (_a = this.getParent().getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding().height) !==
          null && _b !== void 0
          ? _b
          : 0;
      const _c = this.getRange();
      const from = _c.from;
      const range = _c.range;
      const rate = this.isReverse() ? pixel / height : 1 - pixel / height;
      const value = rate * range + from;
      switch (this.getType()) {
        case exports.YAxisType.Percentage: {
          const fromData = this.getParent().getChart().getChartStore().getVisibleFirstData();
          if (isValid(fromData) && isNumber(fromData.close)) {
            return (fromData.close * value) / 100 + fromData.close;
          }
          return 0;
        }
        case exports.YAxisType.Log: {
          return index10(value);
        }
        default: {
          return value;
        }
      }
    };
    YAxisImp.prototype.convertToRealValue = function (value) {
      let v = value;
      if (this.getType() === exports.YAxisType.Log) {
        v = index10(value);
      }
      return v;
    };
    YAxisImp.prototype.convertToPixel = function (value) {
      let v = value;
      switch (this.getType()) {
        case exports.YAxisType.Percentage: {
          const fromData = this.getParent().getChart().getChartStore().getVisibleFirstData();
          if (isValid(fromData) && isNumber(fromData.close)) {
            v = ((value - fromData.close) / fromData.close) * 100;
          }
          break;
        }
        case exports.YAxisType.Log: {
          v = log10(value);
          break;
        }
        default: {
          v = value;
        }
      }
      return this._innerConvertToPixel(v);
    };
    YAxisImp.prototype.convertToNicePixel = function (value) {
      let _a;
      let _b;
      const height =
        (_b = (_a = this.getParent().getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding().height) !==
          null && _b !== void 0
          ? _b
          : 0;
      const pixel = this.convertToPixel(value);
      return Math.round(Math.max(height * 0.05, Math.min(pixel, height * 0.98)));
    };
    YAxisImp.extend = function (template) {
      const Custom = /** @class */ (function (_super) {
        __extends(Custom, _super);
        function Custom() {
          return (_super !== null && _super.apply(this, arguments)) || this;
        }
        Custom.prototype.createTicks = function (params) {
          return template.createTicks(params);
        };
        return Custom;
      })(YAxisImp);
      return Custom;
    };
    return YAxisImp;
  })(AxisImp);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const defaultYAxis = {
    name: 'default',
    createTicks(_a) {
      const defaultTicks = _a.defaultTicks;
      return defaultTicks;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const yAxises = {
    default: YAxisImp.extend(defaultYAxis)
  };
  function registerYAxis(axis) {
    yAxises[axis.name] = YAxisImp.extend(axis);
  }
  function getYAxisClass(name) {
    let _a;
    return (_a = yAxises[name]) !== null && _a !== void 0 ? _a : yAxises.default;
  }

  const Pane = /** @class */ (function () {
    function Pane(rootContainer, afterElement, chart, id) {
      this._bounding = createDefaultBounding();
      this._chart = chart;
      this._id = id;
      this._init(rootContainer, afterElement);
    }
    Pane.prototype._init = function (rootContainer, afterElement) {
      this._rootContainer = rootContainer;
      this._container = createDom('div', {
        width: '100%',
        margin: '0',
        padding: '0',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box'
      });
      if (afterElement !== null) {
        rootContainer.insertBefore(this._container, afterElement);
      } else {
        rootContainer.appendChild(this._container);
      }
    };
    Pane.prototype.getContainer = function () {
      return this._container;
    };
    Pane.prototype.getId = function () {
      return this._id;
    };
    Pane.prototype.getChart = function () {
      return this._chart;
    };
    Pane.prototype.getBounding = function () {
      return this._bounding;
    };
    Pane.prototype.update = function (level) {
      if (this._bounding.height !== this._container.clientHeight) {
        this._container.style.height = ''.concat(this._bounding.height, 'px');
      }
      this.updateImp(
        level !== null && level !== void 0 ? level : 3 /* UpdateLevel.Drawer */,
        this._container,
        this._bounding
      );
    };
    Pane.prototype.destroy = function () {
      this._rootContainer.removeChild(this._container);
    };
    return Pane;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const DrawPane = /** @class */ (function (_super) {
    __extends(DrawPane, _super);
    function DrawPane(rootContainer, afterElement, chart, id, options) {
      const _this = _super.call(this, rootContainer, afterElement, chart, id) || this;
      _this._yAxisWidget = null;
      _this._options = {
        minHeight: PANE_MIN_HEIGHT,
        dragEnabled: true,
        gap: { top: 0.2, bottom: 0.1 },
        axisOptions: { name: 'default', scrollZoomEnabled: true }
      };
      const container = _this.getContainer();
      _this._mainWidget = _this.createMainWidget(container);
      _this._yAxisWidget = _this.createYAxisWidget(container);
      _this.setOptions(options);
      return _this;
    }
    DrawPane.prototype.setOptions = function (options) {
      let _a;
      let _b;
      let _c;
      const name = (_a = options.axisOptions) === null || _a === void 0 ? void 0 : _a.name;
      if ((this._options.axisOptions.name !== name && isString(name)) || !isValid(this._axis)) {
        this._axis = this.createAxisComponent(name !== null && name !== void 0 ? name : 'default');
      }
      merge(this._options, options);
      let container;
      let cursor;
      if (this.getId() === PaneIdConstants.X_AXIS) {
        container = this.getMainWidget().getContainer();
        cursor = 'ew-resize';
      } else {
        container = this.getYAxisWidget().getContainer();
        cursor = 'ns-resize';
      }
      if (
        (_c = (_b = options.axisOptions) === null || _b === void 0 ? void 0 : _b.scrollZoomEnabled) !== null &&
        _c !== void 0
          ? _c
          : true
      ) {
        container.style.cursor = cursor;
      } else {
        container.style.cursor = 'default';
      }
      return this;
    };
    DrawPane.prototype.getOptions = function () {
      return this._options;
    };
    DrawPane.prototype.getAxisComponent = function () {
      return this._axis;
    };
    DrawPane.prototype.setBounding = function (rootBounding, mainBounding, yAxisBounding) {
      let _a;
      let _b;
      merge(this.getBounding(), rootBounding);
      const contentBounding = {};
      if (isValid(rootBounding.height)) {
        contentBounding.height = rootBounding.height;
      }
      if (isValid(rootBounding.top)) {
        contentBounding.top = rootBounding.top;
      }
      this._mainWidget.setBounding(contentBounding);
      (_a = this._yAxisWidget) === null || _a === void 0 ? void 0 : _a.setBounding(contentBounding);
      if (isValid(mainBounding)) {
        this._mainWidget.setBounding(mainBounding);
      }
      if (isValid(yAxisBounding)) {
        (_b = this._yAxisWidget) === null || _b === void 0 ? void 0 : _b.setBounding(yAxisBounding);
      }
      return this;
    };
    DrawPane.prototype.getMainWidget = function () {
      return this._mainWidget;
    };
    DrawPane.prototype.getYAxisWidget = function () {
      return this._yAxisWidget;
    };
    DrawPane.prototype.updateImp = function (level) {
      let _a;
      this._mainWidget.update(level);
      (_a = this._yAxisWidget) === null || _a === void 0 ? void 0 : _a.update(level);
    };
    DrawPane.prototype.destroy = function () {
      let _a;
      _super.prototype.destroy.call(this);
      this._mainWidget.destroy();
      (_a = this._yAxisWidget) === null || _a === void 0 ? void 0 : _a.destroy();
    };
    DrawPane.prototype.getImage = function (includeOverlay) {
      const _a = this.getBounding();
      const width = _a.width;
      const height = _a.height;
      const canvas = createDom('canvas', {
        width: ''.concat(width, 'px'),
        height: ''.concat(height, 'px'),
        boxSizing: 'border-box'
      });
      const ctx = canvas.getContext('2d');
      const pixelRatio = getPixelRatio(canvas);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
      const mainBounding = this._mainWidget.getBounding();
      ctx.drawImage(
        this._mainWidget.getImage(includeOverlay),
        mainBounding.left,
        0,
        mainBounding.width,
        mainBounding.height
      );
      if (this._yAxisWidget !== null) {
        const yAxisBounding = this._yAxisWidget.getBounding();
        ctx.drawImage(
          this._yAxisWidget.getImage(includeOverlay),
          yAxisBounding.left,
          0,
          yAxisBounding.width,
          yAxisBounding.height
        );
      }
      return canvas;
    };
    DrawPane.prototype.createYAxisWidget = function (_container) {
      return null;
    };
    return DrawPane;
  })(Pane);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const IndicatorPane = /** @class */ (function (_super) {
    __extends(IndicatorPane, _super);
    function IndicatorPane() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    IndicatorPane.prototype.createAxisComponent = function (name) {
      const YAxisClass = getYAxisClass(name !== null && name !== void 0 ? name : 'default');
      return new YAxisClass(this);
    };
    IndicatorPane.prototype.createMainWidget = function (container) {
      return new IndicatorWidget(container, this);
    };
    IndicatorPane.prototype.createYAxisWidget = function (container) {
      return new YAxisWidget(container, this);
    };
    return IndicatorPane;
  })(DrawPane);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CandlePane = /** @class */ (function (_super) {
    __extends(CandlePane, _super);
    function CandlePane() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CandlePane.prototype.createMainWidget = function (container) {
      return new CandleWidget(container, this);
    };
    return CandlePane;
  })(IndicatorPane);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const XAxisView = /** @class */ (function (_super) {
    __extends(XAxisView, _super);
    function XAxisView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    XAxisView.prototype.getAxisStyles = function (styles) {
      return styles.xAxis;
    };
    XAxisView.prototype.createAxisLine = function (bounding) {
      return {
        coordinates: [
          { x: 0, y: 0 },
          { x: bounding.width, y: 0 }
        ]
      };
    };
    XAxisView.prototype.createTickLines = function (ticks, _bounding, styles) {
      const tickLineStyles = styles.tickLine;
      const axisLineSize = styles.axisLine.size;
      return ticks.map(function (tick) {
        return {
          coordinates: [
            { x: tick.coord, y: 0 },
            { x: tick.coord, y: axisLineSize + tickLineStyles.length }
          ]
        };
      });
    };
    XAxisView.prototype.createTickTexts = function (ticks, _bounding, styles) {
      const tickTickStyles = styles.tickText;
      const axisLineSize = styles.axisLine.size;
      const tickLineLength = styles.tickLine.length;
      return ticks.map(function (tick) {
        return {
          x: tick.coord,
          y: axisLineSize + tickLineLength + tickTickStyles.marginStart,
          text: tick.text,
          align: 'center',
          baseline: 'top'
        };
      });
    };
    return XAxisView;
  })(AxisView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const OverlayXAxisView = /** @class */ (function (_super) {
    __extends(OverlayXAxisView, _super);
    function OverlayXAxisView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    OverlayXAxisView.prototype.coordinateToPointTimestampDataIndexFlag = function () {
      return true;
    };
    OverlayXAxisView.prototype.coordinateToPointValueFlag = function () {
      return false;
    };
    OverlayXAxisView.prototype.getCompleteOverlays = function (overlayStore) {
      return overlayStore.getInstances();
    };
    OverlayXAxisView.prototype.getProgressOverlay = function (info) {
      return info.instance;
    };
    OverlayXAxisView.prototype.getDefaultFigures = function (
      overlay,
      coordinates,
      bounding,
      _precision,
      dateTimeFormat,
      customApi,
      _thousandsSeparator,
      _decimalFoldThreshold,
      _xAxis,
      _yAxis,
      clickInstanceInfo
    ) {
      let _a;
      const figures = [];
      if (
        overlay.needDefaultXAxisFigure &&
        overlay.id === ((_a = clickInstanceInfo.instance) === null || _a === void 0 ? void 0 : _a.id)
      ) {
        let leftX_1 = Number.MAX_SAFE_INTEGER;
        let rightX_1 = Number.MIN_SAFE_INTEGER;
        coordinates.forEach(function (coordinate, index) {
          leftX_1 = Math.min(leftX_1, coordinate.x);
          rightX_1 = Math.max(rightX_1, coordinate.x);
          const point = overlay.points[index];
          if (isNumber(point.timestamp)) {
            const text = customApi.formatDate(
              dateTimeFormat,
              point.timestamp,
              'YYYY-MM-DD HH:mm',
              exports.FormatDateType.Crosshair
            );
            figures.push({
              type: 'text',
              attrs: { x: coordinate.x, y: 0, text, align: 'center' },
              ignoreEvent: true
            });
          }
        });
        if (coordinates.length > 1) {
          figures.unshift({
            type: 'rect',
            attrs: { x: leftX_1, y: 0, width: rightX_1 - leftX_1, height: bounding.height },
            ignoreEvent: true
          });
        }
      }
      return figures;
    };
    OverlayXAxisView.prototype.getFigures = function (
      overlay,
      coordinates,
      bounding,
      barSpace,
      precision,
      thousandsSeparator,
      decimalFoldThreshold,
      dateTimeFormat,
      defaultStyles,
      xAxis,
      yAxis
    ) {
      let _a;
      let _b;
      return (_b =
        (_a = overlay.createXAxisFigures) === null || _a === void 0
          ? void 0
          : _a.call(overlay, {
              overlay,
              coordinates,
              bounding,
              barSpace,
              precision,
              thousandsSeparator,
              decimalFoldThreshold,
              dateTimeFormat,
              defaultStyles,
              xAxis,
              yAxis
            })) !== null && _b !== void 0
        ? _b
        : [];
    };
    return OverlayXAxisView;
  })(OverlayYAxisView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const CrosshairVerticalLabelView = /** @class */ (function (_super) {
    __extends(CrosshairVerticalLabelView, _super);
    function CrosshairVerticalLabelView() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    CrosshairVerticalLabelView.prototype.compare = function (crosshair) {
      return isValid(crosshair.kLineData) && crosshair.dataIndex === crosshair.realDataIndex;
    };
    CrosshairVerticalLabelView.prototype.getDirectionStyles = function (styles) {
      return styles.vertical;
    };
    CrosshairVerticalLabelView.prototype.getText = function (crosshair, chartStore) {
      let _a;
      const timestamp = (_a = crosshair.kLineData) === null || _a === void 0 ? void 0 : _a.timestamp;
      return chartStore
        .getCustomApi()
        .formatDate(
          chartStore.getTimeScaleStore().getDateTimeFormat(),
          timestamp,
          'YYYY-MM-DD HH:mm',
          exports.FormatDateType.Crosshair
        );
    };
    CrosshairVerticalLabelView.prototype.getTextAttrs = function (text, textWidth, crosshair, bounding, _axis, styles) {
      const x = crosshair.realX;
      let optimalX;
      let align = 'center';
      if (x - textWidth / 2 - styles.paddingLeft < 0) {
        optimalX = 0;
        align = 'left';
      } else if (x + textWidth / 2 + styles.paddingRight > bounding.width) {
        optimalX = bounding.width;
        align = 'right';
      } else {
        optimalX = x;
      }
      return { x: optimalX, y: 0, text, align, baseline: 'top' };
    };
    return CrosshairVerticalLabelView;
  })(CrosshairHorizontalLabelView);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const XAxisWidget = /** @class */ (function (_super) {
    __extends(XAxisWidget, _super);
    function XAxisWidget(rootContainer, pane) {
      const _this = _super.call(this, rootContainer, pane) || this;
      _this._xAxisView = new XAxisView(_this);
      _this._overlayXAxisView = new OverlayXAxisView(_this);
      _this._crosshairVerticalLabelView = new CrosshairVerticalLabelView(_this);
      _this.getContainer().style.cursor = 'ew-resize';
      _this.addChild(_this._overlayXAxisView);
      return _this;
    }
    XAxisWidget.prototype.getName = function () {
      return WidgetNameConstants.X_AXIS;
    };
    XAxisWidget.prototype.updateMain = function (ctx) {
      this._xAxisView.draw(ctx);
    };
    XAxisWidget.prototype.updateOverlay = function (ctx) {
      this._overlayXAxisView.draw(ctx);
      this._crosshairVerticalLabelView.draw(ctx);
    };
    return XAxisWidget;
  })(DrawWidget);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const XAxisImp = /** @class */ (function (_super) {
    __extends(XAxisImp, _super);
    function XAxisImp() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    XAxisImp.prototype.calcRange = function () {
      const chartStore = this.getParent().getChart().getChartStore();
      const _a = chartStore.getTimeScaleStore().getVisibleRange();
      const from = _a.from;
      const to = _a.to;
      const af = from;
      const at = to - 1;
      const range = to - from;
      return {
        from: af,
        to: at,
        range,
        realFrom: af,
        realTo: at,
        realRange: range
      };
    };
    XAxisImp.prototype.optimalTicks = function (ticks) {
      let _a;
      let _b;
      const chart = this.getParent().getChart();
      const chartStore = chart.getChartStore();
      const formatDate = chartStore.getCustomApi().formatDate;
      const optimalTicks = [];
      const tickLength = ticks.length;
      const dataList = chartStore.getDataList();
      if (tickLength > 0) {
        const dateTimeFormat = chartStore.getTimeScaleStore().getDateTimeFormat();
        const tickTextStyles = chart.getStyles().xAxis.tickText;
        const defaultLabelWidth = calcTextWidth(
          '00-00 00:00',
          tickTextStyles.size,
          tickTextStyles.weight,
          tickTextStyles.family
        );
        const pos = Number.parseInt(ticks[0].value, 10);
        const x = this.convertToPixel(pos);
        let tickCountDif = 1;
        if (tickLength > 1) {
          const nextPos = Number.parseInt(ticks[1].value, 10);
          const nextX = this.convertToPixel(nextPos);
          const xDif = Math.abs(nextX - x);
          if (xDif < defaultLabelWidth) {
            tickCountDif = Math.ceil(defaultLabelWidth / xDif);
          }
        }
        for (let i = 0; i < tickLength; i += tickCountDif) {
          const pos_1 = Number.parseInt(ticks[i].value, 10);
          const kLineData = dataList[pos_1];
          const timestamp = kLineData.timestamp;
          let text = formatDate(dateTimeFormat, timestamp, 'HH:mm', exports.FormatDateType.XAxis);
          if (i !== 0) {
            const prevPos = Number.parseInt(ticks[i - tickCountDif].value, 10);
            const prevKLineData = dataList[prevPos];
            const prevTimestamp = prevKLineData.timestamp;
            text =
              (_a = this._optimalTickLabel(formatDate, dateTimeFormat, timestamp, prevTimestamp)) !== null &&
              _a !== void 0
                ? _a
                : text;
          }
          const x_1 = this.convertToPixel(pos_1);
          optimalTicks.push({ text, coord: x_1, value: timestamp });
        }
        const optimalTickLength = optimalTicks.length;
        if (optimalTickLength === 1) {
          optimalTicks[0].text = formatDate(
            dateTimeFormat,
            optimalTicks[0].value,
            'YYYY-MM-DD HH:mm',
            exports.FormatDateType.XAxis
          );
        } else {
          const firstTimestamp = optimalTicks[0].value;
          const secondTimestamp = optimalTicks[1].value;
          if (isValid(optimalTicks[2])) {
            const thirdText = optimalTicks[2].text;
            if (/^[0-9]{2}-[0-9]{2}$/.test(thirdText)) {
              optimalTicks[0].text = formatDate(dateTimeFormat, firstTimestamp, 'MM-DD', exports.FormatDateType.XAxis);
            } else if (/^[0-9]{4}-[0-9]{2}$/.test(thirdText)) {
              optimalTicks[0].text = formatDate(
                dateTimeFormat,
                firstTimestamp,
                'YYYY-MM',
                exports.FormatDateType.XAxis
              );
            } else if (/^[0-9]{4}$/.test(thirdText)) {
              optimalTicks[0].text = formatDate(dateTimeFormat, firstTimestamp, 'YYYY', exports.FormatDateType.XAxis);
            }
          } else {
            optimalTicks[0].text =
              (_b = this._optimalTickLabel(formatDate, dateTimeFormat, firstTimestamp, secondTimestamp)) !== null &&
              _b !== void 0
                ? _b
                : optimalTicks[0].text;
          }
        }
      }
      return optimalTicks;
    };
    XAxisImp.prototype._optimalTickLabel = function (formatDate, dateTimeFormat, timestamp, comparedTimestamp) {
      const year = formatDate(dateTimeFormat, timestamp, 'YYYY', exports.FormatDateType.XAxis);
      const month = formatDate(dateTimeFormat, timestamp, 'YYYY-MM', exports.FormatDateType.XAxis);
      const day = formatDate(dateTimeFormat, timestamp, 'MM-DD', exports.FormatDateType.XAxis);
      if (year !== formatDate(dateTimeFormat, comparedTimestamp, 'YYYY', exports.FormatDateType.XAxis)) {
        return year;
      } else if (month !== formatDate(dateTimeFormat, comparedTimestamp, 'YYYY-MM', exports.FormatDateType.XAxis)) {
        return month;
      } else if (day !== formatDate(dateTimeFormat, comparedTimestamp, 'MM-DD', exports.FormatDateType.XAxis)) {
        return day;
      }
      return null;
    };
    XAxisImp.prototype.getAutoSize = function () {
      const styles = this.getParent().getChart().getStyles();
      const xAxisStyles = styles.xAxis;
      const height = xAxisStyles.size;
      if (height !== 'auto') {
        return height;
      }
      const crosshairStyles = styles.crosshair;
      let xAxisHeight = 0;
      if (xAxisStyles.show) {
        if (xAxisStyles.axisLine.show) {
          xAxisHeight += xAxisStyles.axisLine.size;
        }
        if (xAxisStyles.tickLine.show) {
          xAxisHeight += xAxisStyles.tickLine.length;
        }
        if (xAxisStyles.tickText.show) {
          xAxisHeight += xAxisStyles.tickText.marginStart + xAxisStyles.tickText.marginEnd + xAxisStyles.tickText.size;
        }
      }
      let crosshairVerticalTextHeight = 0;
      if (crosshairStyles.show && crosshairStyles.vertical.show && crosshairStyles.vertical.text.show) {
        crosshairVerticalTextHeight +=
          crosshairStyles.vertical.text.paddingTop +
          crosshairStyles.vertical.text.paddingBottom +
          crosshairStyles.vertical.text.borderSize * 2 +
          crosshairStyles.vertical.text.size;
      }
      return Math.max(xAxisHeight, crosshairVerticalTextHeight);
    };
    XAxisImp.prototype.getSelfBounding = function () {
      return this.getParent().getMainWidget().getBounding();
    };
    XAxisImp.prototype.convertTimestampFromPixel = function (pixel) {
      const timeScaleStore = this.getParent().getChart().getChartStore().getTimeScaleStore();
      const dataIndex = timeScaleStore.coordinateToDataIndex(pixel);
      return timeScaleStore.dataIndexToTimestamp(dataIndex);
    };
    XAxisImp.prototype.convertTimestampToPixel = function (timestamp) {
      const timeScaleStore = this.getParent().getChart().getChartStore().getTimeScaleStore();
      const dataIndex = timeScaleStore.timestampToDataIndex(timestamp);
      return timeScaleStore.dataIndexToCoordinate(dataIndex);
    };
    XAxisImp.prototype.convertFromPixel = function (pixel) {
      return this.getParent().getChart().getChartStore().getTimeScaleStore().coordinateToDataIndex(pixel);
    };
    XAxisImp.prototype.convertToPixel = function (value) {
      return this.getParent().getChart().getChartStore().getTimeScaleStore().dataIndexToCoordinate(value);
    };
    XAxisImp.extend = function (template) {
      const Custom = /** @class */ (function (_super) {
        __extends(Custom, _super);
        function Custom() {
          return (_super !== null && _super.apply(this, arguments)) || this;
        }
        Custom.prototype.createTicks = function (params) {
          return template.createTicks(params);
        };
        return Custom;
      })(XAxisImp);
      return Custom;
    };
    return XAxisImp;
  })(AxisImp);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const defaultXAxis = {
    name: 'default',
    createTicks(_a) {
      const defaultTicks = _a.defaultTicks;
      return defaultTicks;
    }
  };

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const xAxises = {
    default: XAxisImp.extend(defaultXAxis)
  };
  function registerXAxis(axis) {
    xAxises[axis.name] = XAxisImp.extend(axis);
  }
  function getXAxisClass(name) {
    let _a;
    return (_a = xAxises[name]) !== null && _a !== void 0 ? _a : xAxises.default;
  }

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const XAxisPane = /** @class */ (function (_super) {
    __extends(XAxisPane, _super);
    function XAxisPane() {
      return (_super !== null && _super.apply(this, arguments)) || this;
    }
    XAxisPane.prototype.createAxisComponent = function (name) {
      const XAxisClass = getXAxisClass(name);
      return new XAxisClass(this);
    };
    XAxisPane.prototype.createMainWidget = function (container) {
      return new XAxisWidget(container, this);
    };
    return XAxisPane;
  })(DrawPane);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function throttle(func, wait) {
    let previous = 0;
    return function () {
      const now = Date.now();
      if (now - previous > wait) {
        func.apply(this, arguments);
        previous = now;
      }
    };
  }
  // export function memoize<R1 = any, R2 = any> (func: (...args: any[]) => R1, resolver?: (...args: any[]) => R2): (...args: any[]) => R1 {
  //   if (!isFunction(func) || (isValid(resolver) && !isFunction(resolver))) {
  //     throw new TypeError('Expected a function')
  //   }
  //   const memoized = function (...args: any[]): any {
  //     const key = isFunction(resolver) ? resolver.apply(this, args) : args[0]
  //     const cache = memoized.cache
  //     if (cache.has(key)) {
  //       return cache.get(key)
  //     }
  //     const result = func.apply(this, args)
  //     // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
  //     memoized.cache = cache.set(key, result) || cache
  //     return result
  //   }
  //   // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
  //   memoized.cache = new (memoize.Cache || Map)()
  //   return memoized
  // }
  // memoize.Cache = Map

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const SeparatorWidget = /** @class */ (function (_super) {
    __extends(SeparatorWidget, _super);
    function SeparatorWidget(rootContainer, pane) {
      const _this = _super.call(this, rootContainer, pane) || this;
      _this._dragFlag = false;
      _this._dragStartY = 0;
      _this._topPaneHeight = 0;
      _this._bottomPaneHeight = 0;
      // eslint-disable-next-line @typescript-eslint/unbound-method
      _this._pressedMouseMoveEvent = throttle(_this._pressedTouchMouseMoveEvent, 20);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      _this
        .registerEvent('touchStartEvent', _this._mouseDownEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('touchMoveEvent', _this._pressedMouseMoveEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('touchEndEvent', _this._mouseUpEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('mouseDownEvent', _this._mouseDownEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('mouseUpEvent', _this._mouseUpEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('pressedMouseMoveEvent', _this._pressedMouseMoveEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('mouseEnterEvent', _this._mouseEnterEvent.bind(_this))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .registerEvent('mouseLeaveEvent', _this._mouseLeaveEvent.bind(_this));
      return _this;
    }
    SeparatorWidget.prototype.getName = function () {
      return WidgetNameConstants.SEPARATOR;
    };
    SeparatorWidget.prototype.checkEventOn = function () {
      return true;
    };
    SeparatorWidget.prototype._mouseDownEvent = function (event) {
      this._dragFlag = true;
      this._dragStartY = event.pageY;
      const pane = this.getPane();
      this._topPaneHeight = pane.getTopPane().getBounding().height;
      this._bottomPaneHeight = pane.getBottomPane().getBounding().height;
      return true;
    };
    SeparatorWidget.prototype._mouseUpEvent = function () {
      this._dragFlag = false;
      return this._mouseLeaveEvent();
    };
    SeparatorWidget.prototype._pressedTouchMouseMoveEvent = function (event) {
      const dragDistance = event.pageY - this._dragStartY;
      const currentPane = this.getPane();
      const topPane = currentPane.getTopPane();
      const bottomPane = currentPane.getBottomPane();
      const isUpDrag = dragDistance < 0;
      if (
        topPane !== null &&
        (bottomPane === null || bottomPane === void 0 ? void 0 : bottomPane.getOptions().dragEnabled)
      ) {
        let reducedPane = void 0;
        let increasedPane = void 0;
        let startDragReducedPaneHeight = void 0;
        let startDragIncreasedPaneHeight = void 0;
        if (isUpDrag) {
          reducedPane = topPane;
          increasedPane = bottomPane;
          startDragReducedPaneHeight = this._topPaneHeight;
          startDragIncreasedPaneHeight = this._bottomPaneHeight;
        } else {
          reducedPane = bottomPane;
          increasedPane = topPane;
          startDragReducedPaneHeight = this._bottomPaneHeight;
          startDragIncreasedPaneHeight = this._topPaneHeight;
        }
        const reducedPaneMinHeight = reducedPane.getOptions().minHeight;
        if (startDragReducedPaneHeight > reducedPaneMinHeight) {
          const reducedPaneHeight = Math.max(startDragReducedPaneHeight - Math.abs(dragDistance), reducedPaneMinHeight);
          const diffHeight = startDragReducedPaneHeight - reducedPaneHeight;
          reducedPane.setBounding({ height: reducedPaneHeight });
          increasedPane.setBounding({ height: startDragIncreasedPaneHeight + diffHeight });
          const chart = currentPane.getChart();
          chart
            .getChartStore()
            .getActionStore()
            .execute(exports.ActionType.OnPaneDrag, { paneId: currentPane.getId() });
          chart.adjustPaneViewport(true, true, true, true, true);
        }
      }
      return true;
    };
    SeparatorWidget.prototype._mouseEnterEvent = function () {
      let _a;
      const pane = this.getPane();
      const bottomPane = pane.getBottomPane();
      if (
        (_a = bottomPane === null || bottomPane === void 0 ? void 0 : bottomPane.getOptions().dragEnabled) !== null &&
        _a !== void 0
          ? _a
          : false
      ) {
        const chart = pane.getChart();
        const styles = chart.getStyles().separator;
        this.getContainer().style.background = styles.activeBackgroundColor;
        return true;
      }
      return false;
    };
    SeparatorWidget.prototype._mouseLeaveEvent = function () {
      if (!this._dragFlag) {
        this.getContainer().style.background = '';
        return true;
      }
      return false;
    };
    SeparatorWidget.prototype.createContainer = function () {
      return createDom('div', {
        width: '100%',
        height: ''.concat(REAL_SEPARATOR_HEIGHT, 'px'),
        margin: '0',
        padding: '0',
        position: 'absolute',
        top: '-3px',
        zIndex: '20',
        boxSizing: 'border-box',
        cursor: 'ns-resize'
      });
    };
    SeparatorWidget.prototype.updateImp = function (container, _bounding, level) {
      if (level === 4 /* UpdateLevel.All */ || level === 2 /* UpdateLevel.Separator */) {
        const styles = this.getPane().getChart().getStyles().separator;
        container.style.top = ''.concat(-Math.floor((REAL_SEPARATOR_HEIGHT - styles.size) / 2), 'px');
        container.style.height = ''.concat(REAL_SEPARATOR_HEIGHT, 'px');
      }
    };
    return SeparatorWidget;
  })(Widget);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const SeparatorPane = /** @class */ (function (_super) {
    __extends(SeparatorPane, _super);
    function SeparatorPane(rootContainer, afterElement, chart, id, topPane, bottomPane) {
      const _this = _super.call(this, rootContainer, afterElement, chart, id) || this;
      _this.getContainer().style.overflow = '';
      _this._topPane = topPane;
      _this._bottomPane = bottomPane;
      _this._separatorWidget = new SeparatorWidget(_this.getContainer(), _this);
      return _this;
    }
    SeparatorPane.prototype.setBounding = function (rootBounding) {
      merge(this.getBounding(), rootBounding);
      return this;
    };
    SeparatorPane.prototype.getTopPane = function () {
      return this._topPane;
    };
    SeparatorPane.prototype.setTopPane = function (pane) {
      this._topPane = pane;
      return this;
    };
    SeparatorPane.prototype.getBottomPane = function () {
      return this._bottomPane;
    };
    SeparatorPane.prototype.setBottomPane = function (pane) {
      this._bottomPane = pane;
      return this;
    };
    SeparatorPane.prototype.getWidget = function () {
      return this._separatorWidget;
    };
    SeparatorPane.prototype.getImage = function (_includeOverlay) {
      const _a = this.getBounding();
      const width = _a.width;
      const height = _a.height;
      const styles = this.getChart().getStyles().separator;
      const canvas = createDom('canvas', {
        width: ''.concat(width, 'px'),
        height: ''.concat(height, 'px'),
        boxSizing: 'border-box'
      });
      const ctx = canvas.getContext('2d');
      const pixelRatio = getPixelRatio(canvas);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
      ctx.fillStyle = styles.color;
      ctx.fillRect(0, 0, width, height);
      return canvas;
    };
    SeparatorPane.prototype.updateImp = function (level, container, bounding) {
      if (level === 4 /* UpdateLevel.All */ || level === 2 /* UpdateLevel.Separator */) {
        const styles = this.getChart().getStyles().separator;
        container.style.backgroundColor = styles.color;
        container.style.height = ''.concat(bounding.height, 'px');
        container.style.marginLeft = ''.concat(bounding.left, 'px');
        container.style.width = ''.concat(bounding.width, 'px');
        this._separatorWidget.update(level);
      }
    };
    return SeparatorPane;
  })(Pane);

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  function isFF() {
    let _a;
    if (typeof window === 'undefined') {
      return false;
    }
    return (
      ((_a = window.navigator.userAgent.toLowerCase().indexOf('firefox')) !== null && _a !== void 0 ? _a : -1) > -1
    );
  }
  function isIOS() {
    if (typeof window === 'undefined') {
      return false;
    }
    return /iPhone|iPad|iPod/.test(window.navigator.platform);
  }

  /* eslint-disable @typescript-eslint/no-unsafe-argument */
  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const TOUCH_MIN_RADIUS = 10;
  // TODO: get rid of a lot of boolean flags, probably we should replace it with some enum
  const SyntheticEvent = /** @class */ (function () {
    function SyntheticEvent(target, handler, options) {
      const _this = this;
      this._clickCount = 0;
      this._clickTimeoutId = null;
      this._clickCoordinate = { x: Number.NEGATIVE_INFINITY, y: Number.POSITIVE_INFINITY };
      this._tapCount = 0;
      this._tapTimeoutId = null;
      this._tapCoordinate = { x: Number.NEGATIVE_INFINITY, y: Number.POSITIVE_INFINITY };
      this._longTapTimeoutId = null;
      this._longTapActive = false;
      this._mouseMoveStartCoordinate = null;
      this._touchMoveStartCoordinate = null;
      this._touchMoveExceededManhattanDistance = false;
      this._cancelClick = false;
      this._cancelTap = false;
      this._unsubscribeOutsideMouseEvents = null;
      this._unsubscribeOutsideTouchEvents = null;
      this._unsubscribeMobileSafariEvents = null;
      this._unsubscribeMousemove = null;
      this._unsubscribeMouseWheel = null;
      this._unsubscribeContextMenu = null;
      this._unsubscribeRootMouseEvents = null;
      this._unsubscribeRootTouchEvents = null;
      this._startPinchMiddleCoordinate = null;
      this._startPinchDistance = 0;
      this._pinchPrevented = false;
      this._preventTouchDragProcess = false;
      this._mousePressed = false;
      this._lastTouchEventTimeStamp = 0;
      // for touchstart/touchmove/touchend events we handle only first touch
      // i.e. we don't support several active touches at the same time (except pinch event)
      this._activeTouchId = null;
      // accept all mouse leave events if it's not an iOS device
      // see _mouseEnterHandler, _mouseMoveHandler, _mouseLeaveHandler
      this._acceptMouseLeave = !isIOS();
      /**
       * In Firefox mouse events dont't fire if the mouse position is outside of the browser's border.
       * To prevent the mouse from hanging while pressed we're subscribing on the mouseleave event of the document element.
       * We're subscribing on mouseleave, but this event is actually fired on mouseup outside of the browser's border.
       */
      this._onFirefoxOutsideMouseUp = function (mouseUpEvent) {
        _this._mouseUpHandler(mouseUpEvent);
      };
      /**
       * Safari doesn't fire touchstart/mousedown events on double tap since iOS 13.
       * There are two possible solutions:
       * 1) Call preventDefault in touchEnd handler. But it also prevents click event from firing.
       * 2) Add listener on dblclick event that fires with the preceding mousedown/mouseup.
       * https://developer.apple.com/forums/thread/125073
       */
      this._onMobileSafariDoubleClick = function (dblClickEvent) {
        if (_this._firesTouchEvents(dblClickEvent)) {
          ++_this._tapCount;
          if (_this._tapTimeoutId !== null && _this._tapCount > 1) {
            var manhattanDistance = _this._mouseTouchMoveWithDownInfo(
              _this._getCoordinate(dblClickEvent),
              _this._tapCoordinate
            ).manhattanDistance;
            if (manhattanDistance < 30 /* ManhattanDistance.DoubleTap */ && !_this._cancelTap) {
              _this._processEvent(_this._makeCompatEvent(dblClickEvent), _this._handler.doubleTapEvent);
            }
            _this._resetTapTimeout();
          }
        } else {
          ++_this._clickCount;
          if (_this._clickTimeoutId !== null && _this._clickCount > 1) {
            var manhattanDistance = _this._mouseTouchMoveWithDownInfo(
              _this._getCoordinate(dblClickEvent),
              _this._clickCoordinate
            ).manhattanDistance;
            if (manhattanDistance < 5 /* ManhattanDistance.DoubleClick */ && !_this._cancelClick) {
              _this._processEvent(_this._makeCompatEvent(dblClickEvent), _this._handler.mouseDoubleClickEvent);
            }
            _this._resetClickTimeout();
          }
        }
      };
      this._target = target;
      this._handler = handler;
      this._options = options;
      this._init();
    }
    SyntheticEvent.prototype.destroy = function () {
      if (this._unsubscribeOutsideMouseEvents !== null) {
        this._unsubscribeOutsideMouseEvents();
        this._unsubscribeOutsideMouseEvents = null;
      }
      if (this._unsubscribeOutsideTouchEvents !== null) {
        this._unsubscribeOutsideTouchEvents();
        this._unsubscribeOutsideTouchEvents = null;
      }
      if (this._unsubscribeMousemove !== null) {
        this._unsubscribeMousemove();
        this._unsubscribeMousemove = null;
      }
      if (this._unsubscribeMouseWheel !== null) {
        this._unsubscribeMouseWheel();
        this._unsubscribeMouseWheel = null;
      }
      if (this._unsubscribeContextMenu !== null) {
        this._unsubscribeContextMenu();
        this._unsubscribeContextMenu = null;
      }
      if (this._unsubscribeRootMouseEvents !== null) {
        this._unsubscribeRootMouseEvents();
        this._unsubscribeRootMouseEvents = null;
      }
      if (this._unsubscribeRootTouchEvents !== null) {
        this._unsubscribeRootTouchEvents();
        this._unsubscribeRootTouchEvents = null;
      }
      if (this._unsubscribeMobileSafariEvents !== null) {
        this._unsubscribeMobileSafariEvents();
        this._unsubscribeMobileSafariEvents = null;
      }
      this._clearLongTapTimeout();
      this._resetClickTimeout();
    };
    SyntheticEvent.prototype._mouseEnterHandler = function (enterEvent) {
      const _this = this;
      let _a;
      let _b;
      let _c;
      (_a = this._unsubscribeMousemove) === null || _a === void 0 ? void 0 : _a.call(this);
      (_b = this._unsubscribeMouseWheel) === null || _b === void 0 ? void 0 : _b.call(this);
      (_c = this._unsubscribeContextMenu) === null || _c === void 0 ? void 0 : _c.call(this);
      const boundMouseMoveHandler = this._mouseMoveHandler.bind(this);
      this._unsubscribeMousemove = function () {
        _this._target.removeEventListener('mousemove', boundMouseMoveHandler);
      };
      this._target.addEventListener('mousemove', boundMouseMoveHandler);
      const boundMouseWheel = this._mouseWheelHandler.bind(this);
      this._unsubscribeMouseWheel = function () {
        _this._target.removeEventListener('wheel', boundMouseWheel);
      };
      this._target.addEventListener('wheel', boundMouseWheel, { passive: false });
      const boundContextMenu = this._contextMenuHandler.bind(this);
      this._unsubscribeContextMenu = function () {
        _this._target.removeEventListener('contextmenu', boundContextMenu);
      };
      this._target.addEventListener('contextmenu', boundContextMenu, { passive: false });
      if (this._firesTouchEvents(enterEvent)) {
        return;
      }
      this._processEvent(this._makeCompatEvent(enterEvent), this._handler.mouseEnterEvent);
      this._acceptMouseLeave = true;
    };
    SyntheticEvent.prototype._resetClickTimeout = function () {
      if (this._clickTimeoutId !== null) {
        clearTimeout(this._clickTimeoutId);
      }
      this._clickCount = 0;
      this._clickTimeoutId = null;
      this._clickCoordinate = { x: Number.NEGATIVE_INFINITY, y: Number.POSITIVE_INFINITY };
    };
    SyntheticEvent.prototype._resetTapTimeout = function () {
      if (this._tapTimeoutId !== null) {
        clearTimeout(this._tapTimeoutId);
      }
      this._tapCount = 0;
      this._tapTimeoutId = null;
      this._tapCoordinate = { x: Number.NEGATIVE_INFINITY, y: Number.POSITIVE_INFINITY };
    };
    SyntheticEvent.prototype._mouseMoveHandler = function (moveEvent) {
      if (this._mousePressed || this._touchMoveStartCoordinate !== null) {
        return;
      }
      if (this._firesTouchEvents(moveEvent)) {
        return;
      }
      this._processEvent(this._makeCompatEvent(moveEvent), this._handler.mouseMoveEvent);
      this._acceptMouseLeave = true;
    };
    SyntheticEvent.prototype._mouseWheelHandler = function (wheelEvent) {
      if (Math.abs(wheelEvent.deltaX) > Math.abs(wheelEvent.deltaY)) {
        if (!isValid(this._handler.mouseWheelHortEvent)) {
          return;
        }
        this._preventDefault(wheelEvent);
        if (Math.abs(wheelEvent.deltaX) === 0) {
          return;
        }
        this._handler.mouseWheelHortEvent(this._makeCompatEvent(wheelEvent), -wheelEvent.deltaX);
      } else {
        if (!isValid(this._handler.mouseWheelVertEvent)) {
          return;
        }
        let deltaY = -(wheelEvent.deltaY / 100);
        if (deltaY === 0) {
          return;
        }
        this._preventDefault(wheelEvent);
        switch (wheelEvent.deltaMode) {
          case wheelEvent.DOM_DELTA_PAGE:
            deltaY *= 120;
            break;
          case wheelEvent.DOM_DELTA_LINE:
            deltaY *= 32;
            break;
        }
        if (deltaY !== 0) {
          const scale = Math.sign(deltaY) * Math.min(1, Math.abs(deltaY));
          this._handler.mouseWheelVertEvent(this._makeCompatEvent(wheelEvent), scale);
        }
      }
    };
    SyntheticEvent.prototype._contextMenuHandler = function (mouseEvent) {
      this._preventDefault(mouseEvent);
    };
    SyntheticEvent.prototype._touchMoveHandler = function (moveEvent) {
      const touch = this._touchWithId(moveEvent.changedTouches, this._activeTouchId);
      if (touch === null) {
        return;
      }
      this._lastTouchEventTimeStamp = this._eventTimeStamp(moveEvent);
      if (this._startPinchMiddleCoordinate !== null) {
        return;
      }
      if (this._preventTouchDragProcess) {
        return;
      }
      // prevent pinch if move event comes faster than the second touch
      this._pinchPrevented = true;
      const moveInfo = this._mouseTouchMoveWithDownInfo(this._getCoordinate(touch), this._touchMoveStartCoordinate);
      const xOffset = moveInfo.xOffset;
      const yOffset = moveInfo.yOffset;
      const manhattanDistance = moveInfo.manhattanDistance;
      if (!this._touchMoveExceededManhattanDistance && manhattanDistance < 5 /* ManhattanDistance.CancelTap */) {
        return;
      }
      if (!this._touchMoveExceededManhattanDistance) {
        // first time when current position exceeded manhattan distance
        // vertical drag is more important than horizontal drag
        // because we scroll the page vertically often than horizontally
        const correctedXOffset = xOffset * 0.5;
        // a drag can be only if touch page scroll isn't allowed
        const isVertDrag = yOffset >= correctedXOffset && !this._options.treatVertDragAsPageScroll();
        const isHorzDrag = correctedXOffset > yOffset && !this._options.treatHorzDragAsPageScroll();
        // if drag event happened then we should revert preventDefault state to original one
        // and try to process the drag event
        // else we shouldn't prevent default of the event and ignore processing the drag event
        if (!isVertDrag && !isHorzDrag) {
          this._preventTouchDragProcess = true;
        }
        this._touchMoveExceededManhattanDistance = true;
        // if manhattan distance is more that 5 - we should cancel tap event
        this._cancelTap = true;
        this._clearLongTapTimeout();
        this._resetTapTimeout();
      }
      if (!this._preventTouchDragProcess) {
        this._processEvent(this._makeCompatEvent(moveEvent, touch), this._handler.touchMoveEvent);
        // we should prevent default in case of touch only
        // to prevent scroll of the page
        // preventDefault(moveEvent)
      }
    };
    SyntheticEvent.prototype._mouseMoveWithDownHandler = function (moveEvent) {
      if (moveEvent.button !== 0 /* MouseEventButton.Left */) {
        return;
      }
      const moveInfo = this._mouseTouchMoveWithDownInfo(this._getCoordinate(moveEvent), this._mouseMoveStartCoordinate);
      const manhattanDistance = moveInfo.manhattanDistance;
      if (manhattanDistance >= 5 /* ManhattanDistance.CancelClick */) {
        // if manhattan distance is more that 5 - we should cancel click event
        this._cancelClick = true;
        this._resetClickTimeout();
      }
      if (this._cancelClick) {
        // if this._cancelClick is true, that means that minimum manhattan distance is already exceeded
        this._processEvent(this._makeCompatEvent(moveEvent), this._handler.pressedMouseMoveEvent);
      }
    };
    SyntheticEvent.prototype._mouseTouchMoveWithDownInfo = function (currentCoordinate, startCoordinate) {
      const xOffset = Math.abs(startCoordinate.x - currentCoordinate.x);
      const yOffset = Math.abs(startCoordinate.y - currentCoordinate.y);
      const manhattanDistance = xOffset + yOffset;
      return { xOffset, yOffset, manhattanDistance };
    };
    // eslint-disable-next-line complexity
    SyntheticEvent.prototype._touchEndHandler = function (touchEndEvent) {
      let touch = this._touchWithId(touchEndEvent.changedTouches, this._activeTouchId);
      if (touch === null && touchEndEvent.touches.length === 0) {
        // something went wrong, somehow we missed the required touchend event
        // probably the browser has not sent this event
        touch = touchEndEvent.changedTouches[0];
      }
      if (touch === null) {
        return;
      }
      this._activeTouchId = null;
      this._lastTouchEventTimeStamp = this._eventTimeStamp(touchEndEvent);
      this._clearLongTapTimeout();
      this._touchMoveStartCoordinate = null;
      if (this._unsubscribeRootTouchEvents !== null) {
        this._unsubscribeRootTouchEvents();
        this._unsubscribeRootTouchEvents = null;
      }
      const compatEvent = this._makeCompatEvent(touchEndEvent, touch);
      this._processEvent(compatEvent, this._handler.touchEndEvent);
      ++this._tapCount;
      if (this._tapTimeoutId !== null && this._tapCount > 1) {
        // check that both clicks are near enough
        const manhattanDistance = this._mouseTouchMoveWithDownInfo(
          this._getCoordinate(touch),
          this._tapCoordinate
        ).manhattanDistance;
        if (manhattanDistance < 30 /* ManhattanDistance.DoubleTap */ && !this._cancelTap) {
          this._processEvent(compatEvent, this._handler.doubleTapEvent);
        }
        this._resetTapTimeout();
      } else if (!this._cancelTap) {
        this._processEvent(compatEvent, this._handler.tapEvent);
        // do not fire mouse events if tap handler was executed
        // prevent click event on new dom element (who appeared after tap)
        if (isValid(this._handler.tapEvent)) {
          this._preventDefault(touchEndEvent);
        }
      }
      // prevent, for example, safari's dblclick-to-zoom or fast-click after long-tap
      // we handle mouseDoubleClickEvent here ourselves
      if (this._tapCount === 0) {
        this._preventDefault(touchEndEvent);
      }
      if (touchEndEvent.touches.length === 0) {
        if (this._longTapActive) {
          this._longTapActive = false;
          // prevent native click event
          this._preventDefault(touchEndEvent);
        }
      }
    };
    SyntheticEvent.prototype._mouseUpHandler = function (mouseUpEvent) {
      if (mouseUpEvent.button !== 0 /* MouseEventButton.Left */) {
        return;
      }
      const compatEvent = this._makeCompatEvent(mouseUpEvent);
      this._mouseMoveStartCoordinate = null;
      this._mousePressed = false;
      if (this._unsubscribeRootMouseEvents !== null) {
        this._unsubscribeRootMouseEvents();
        this._unsubscribeRootMouseEvents = null;
      }
      if (isFF()) {
        const rootElement = this._target.ownerDocument.documentElement;
        rootElement.removeEventListener('mouseleave', this._onFirefoxOutsideMouseUp);
      }
      if (this._firesTouchEvents(mouseUpEvent)) {
        return;
      }
      this._processEvent(compatEvent, this._handler.mouseUpEvent);
      ++this._clickCount;
      if (this._clickTimeoutId !== null && this._clickCount > 1) {
        // check that both clicks are near enough
        const manhattanDistance = this._mouseTouchMoveWithDownInfo(
          this._getCoordinate(mouseUpEvent),
          this._clickCoordinate
        ).manhattanDistance;
        if (manhattanDistance < 5 /* ManhattanDistance.DoubleClick */ && !this._cancelClick) {
          this._processEvent(compatEvent, this._handler.mouseDoubleClickEvent);
        }
        this._resetClickTimeout();
      } else if (!this._cancelClick) {
        this._processEvent(compatEvent, this._handler.mouseClickEvent);
      }
    };
    SyntheticEvent.prototype._clearLongTapTimeout = function () {
      if (this._longTapTimeoutId === null) {
        return;
      }
      clearTimeout(this._longTapTimeoutId);
      this._longTapTimeoutId = null;
    };
    SyntheticEvent.prototype._touchStartHandler = function (downEvent) {
      if (this._activeTouchId !== null) {
        return;
      }
      const touch = downEvent.changedTouches[0];
      this._activeTouchId = touch.identifier;
      this._lastTouchEventTimeStamp = this._eventTimeStamp(downEvent);
      const rootElement = this._target.ownerDocument.documentElement;
      this._cancelTap = false;
      this._touchMoveExceededManhattanDistance = false;
      this._preventTouchDragProcess = false;
      this._touchMoveStartCoordinate = this._getCoordinate(touch);
      if (this._unsubscribeRootTouchEvents !== null) {
        this._unsubscribeRootTouchEvents();
        this._unsubscribeRootTouchEvents = null;
      }
      {
        const boundTouchMoveWithDownHandler_1 = this._touchMoveHandler.bind(this);
        const boundTouchEndHandler_1 = this._touchEndHandler.bind(this);
        this._unsubscribeRootTouchEvents = function () {
          rootElement.removeEventListener('touchmove', boundTouchMoveWithDownHandler_1);
          rootElement.removeEventListener('touchend', boundTouchEndHandler_1);
        };
        rootElement.addEventListener('touchmove', boundTouchMoveWithDownHandler_1, { passive: false });
        rootElement.addEventListener('touchend', boundTouchEndHandler_1, { passive: false });
        this._clearLongTapTimeout();
        this._longTapTimeoutId = setTimeout(this._longTapHandler.bind(this, downEvent), 500 /* Delay.LongTap */);
      }
      this._processEvent(this._makeCompatEvent(downEvent, touch), this._handler.touchStartEvent);
      if (this._tapTimeoutId === null) {
        this._tapCount = 0;
        this._tapTimeoutId = setTimeout(this._resetTapTimeout.bind(this), 500 /* Delay.ResetClick */);
        this._tapCoordinate = this._getCoordinate(touch);
      }
    };
    SyntheticEvent.prototype._mouseDownHandler = function (downEvent) {
      if (downEvent.button === 2 /* MouseEventButton.Right */) {
        this._preventDefault(downEvent);
        this._processEvent(this._makeCompatEvent(downEvent), this._handler.mouseRightClickEvent);
        return;
      }
      if (downEvent.button !== 0 /* MouseEventButton.Left */) {
        return;
      }
      const rootElement = this._target.ownerDocument.documentElement;
      if (isFF()) {
        rootElement.addEventListener('mouseleave', this._onFirefoxOutsideMouseUp);
      }
      this._cancelClick = false;
      this._mouseMoveStartCoordinate = this._getCoordinate(downEvent);
      if (this._unsubscribeRootMouseEvents !== null) {
        this._unsubscribeRootMouseEvents();
        this._unsubscribeRootMouseEvents = null;
      }
      {
        const boundMouseMoveWithDownHandler_1 = this._mouseMoveWithDownHandler.bind(this);
        const boundMouseUpHandler_1 = this._mouseUpHandler.bind(this);
        this._unsubscribeRootMouseEvents = function () {
          rootElement.removeEventListener('mousemove', boundMouseMoveWithDownHandler_1);
          rootElement.removeEventListener('mouseup', boundMouseUpHandler_1);
        };
        rootElement.addEventListener('mousemove', boundMouseMoveWithDownHandler_1);
        rootElement.addEventListener('mouseup', boundMouseUpHandler_1);
      }
      this._mousePressed = true;
      if (this._firesTouchEvents(downEvent)) {
        return;
      }
      this._processEvent(this._makeCompatEvent(downEvent), this._handler.mouseDownEvent);
      if (this._clickTimeoutId === null) {
        this._clickCount = 0;
        this._clickTimeoutId = setTimeout(this._resetClickTimeout.bind(this), 500 /* Delay.ResetClick */);
        this._clickCoordinate = this._getCoordinate(downEvent);
      }
    };
    SyntheticEvent.prototype._init = function () {
      const _this = this;
      this._target.addEventListener('mouseenter', this._mouseEnterHandler.bind(this));
      // Do not show context menu when something went wrong
      this._target.addEventListener('touchcancel', this._clearLongTapTimeout.bind(this));
      {
        const doc_1 = this._target.ownerDocument;
        const outsideHandler_1 = function (event) {
          if (_this._handler.mouseDownOutsideEvent == null) {
            return;
          }
          if (event.composed && _this._target.contains(event.composedPath()[0])) {
            return;
          }
          if (event.target !== null && _this._target.contains(event.target)) {
            return;
          }
          _this._handler.mouseDownOutsideEvent({ x: 0, y: 0, pageX: 0, pageY: 0 });
        };
        this._unsubscribeOutsideTouchEvents = function () {
          doc_1.removeEventListener('touchstart', outsideHandler_1);
        };
        this._unsubscribeOutsideMouseEvents = function () {
          doc_1.removeEventListener('mousedown', outsideHandler_1);
        };
        doc_1.addEventListener('mousedown', outsideHandler_1);
        doc_1.addEventListener('touchstart', outsideHandler_1, { passive: true });
      }
      if (isIOS()) {
        this._unsubscribeMobileSafariEvents = function () {
          _this._target.removeEventListener('dblclick', _this._onMobileSafariDoubleClick);
        };
        this._target.addEventListener('dblclick', this._onMobileSafariDoubleClick);
      }
      this._target.addEventListener('mouseleave', this._mouseLeaveHandler.bind(this));
      this._target.addEventListener('touchstart', this._touchStartHandler.bind(this), { passive: true });
      this._target.addEventListener('mousedown', function (e) {
        if (e.button === 1 /* MouseEventButton.Middle */) {
          // prevent incorrect scrolling event
          e.preventDefault();
          return false;
        }
        return undefined;
      });
      this._target.addEventListener('mousedown', this._mouseDownHandler.bind(this));
      this._initPinch();
      // Hey mobile Safari, what's up?
      // If mobile Safari doesn't have any touchmove handler with passive=false
      // it treats a touchstart and the following touchmove events as cancelable=false,
      // so we can't prevent them (as soon we subscribe on touchmove inside touchstart's handler).
      // And we'll get scroll of the page along with chart's one instead of only chart's scroll.
      this._target.addEventListener('touchmove', function () {}, { passive: false });
    };
    SyntheticEvent.prototype._initPinch = function () {
      const _this = this;
      if (
        !isValid(this._handler.pinchStartEvent) &&
        !isValid(this._handler.pinchEvent) &&
        !isValid(this._handler.pinchEndEvent)
      ) {
        return;
      }
      this._target.addEventListener(
        'touchstart',
        function (event) {
          _this._checkPinchState(event.touches);
        },
        { passive: true }
      );
      this._target.addEventListener(
        'touchmove',
        function (event) {
          if (event.touches.length !== 2 || _this._startPinchMiddleCoordinate === null) {
            return;
          }
          if (isValid(_this._handler.pinchEvent)) {
            const currentDistance = _this._getTouchDistance(event.touches[0], event.touches[1]);
            const scale = currentDistance / _this._startPinchDistance;
            _this._handler.pinchEvent({ ..._this._startPinchMiddleCoordinate, pageX: 0, pageY: 0 }, scale);
            _this._preventDefault(event);
          }
        },
        { passive: false }
      );
      this._target.addEventListener('touchend', function (event) {
        _this._checkPinchState(event.touches);
      });
    };
    SyntheticEvent.prototype._checkPinchState = function (touches) {
      if (touches.length === 1) {
        this._pinchPrevented = false;
      }
      if (touches.length !== 2 || this._pinchPrevented || this._longTapActive) {
        this._stopPinch();
      } else {
        this._startPinch(touches);
      }
    };
    SyntheticEvent.prototype._startPinch = function (touches) {
      let _a;
      const box = (_a = this._target.getBoundingClientRect()) !== null && _a !== void 0 ? _a : { left: 0, top: 0 };
      this._startPinchMiddleCoordinate = {
        x: (touches[0].clientX - box.left + (touches[1].clientX - box.left)) / 2,
        y: (touches[0].clientY - box.top + (touches[1].clientY - box.top)) / 2
      };
      this._startPinchDistance = this._getTouchDistance(touches[0], touches[1]);
      if (isValid(this._handler.pinchStartEvent)) {
        this._handler.pinchStartEvent({ x: 0, y: 0, pageX: 0, pageY: 0 });
      }
      this._clearLongTapTimeout();
    };
    SyntheticEvent.prototype._stopPinch = function () {
      if (this._startPinchMiddleCoordinate === null) {
        return;
      }
      this._startPinchMiddleCoordinate = null;
      if (isValid(this._handler.pinchEndEvent)) {
        this._handler.pinchEndEvent({ x: 0, y: 0, pageX: 0, pageY: 0 });
      }
    };
    SyntheticEvent.prototype._mouseLeaveHandler = function (event) {
      let _a;
      let _b;
      let _c;
      (_a = this._unsubscribeMousemove) === null || _a === void 0 ? void 0 : _a.call(this);
      (_b = this._unsubscribeMouseWheel) === null || _b === void 0 ? void 0 : _b.call(this);
      (_c = this._unsubscribeContextMenu) === null || _c === void 0 ? void 0 : _c.call(this);
      if (this._firesTouchEvents(event)) {
        return;
      }
      if (!this._acceptMouseLeave) {
        // mobile Safari sometimes emits mouse leave event for no reason, there is no way to handle it in other way
        // just ignore this event if there was no mouse move or mouse enter events
        return;
      }
      this._processEvent(this._makeCompatEvent(event), this._handler.mouseLeaveEvent);
      // accept all mouse leave events if it's not an iOS device
      this._acceptMouseLeave = !isIOS();
    };
    SyntheticEvent.prototype._longTapHandler = function (event) {
      const touch = this._touchWithId(event.touches, this._activeTouchId);
      if (touch === null) {
        return;
      }
      this._processEvent(this._makeCompatEvent(event, touch), this._handler.longTapEvent);
      this._cancelTap = true;
      // long tap is active until touchend event with 0 touches occurred
      this._longTapActive = true;
    };
    SyntheticEvent.prototype._firesTouchEvents = function (e) {
      let _a;
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      if (isValid((_a = e.sourceCapabilities) === null || _a === void 0 ? void 0 : _a.firesTouchEvents)) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
        return e.sourceCapabilities.firesTouchEvents;
      }
      return this._eventTimeStamp(e) < this._lastTouchEventTimeStamp + 500 /* Delay.PreventFiresTouchEvents */;
    };
    SyntheticEvent.prototype._processEvent = function (event, callback) {
      callback === null || callback === void 0 ? void 0 : callback.call(this._handler, event);
    };
    SyntheticEvent.prototype._makeCompatEvent = function (event, touch) {
      const _this = this;
      let _a;
      // TouchEvent has no clientX/Y coordinates:
      // We have to use the last Touch instead
      const eventLike = touch !== null && touch !== void 0 ? touch : event;
      const box = (_a = this._target.getBoundingClientRect()) !== null && _a !== void 0 ? _a : { left: 0, top: 0 };
      return {
        x: eventLike.clientX - box.left,
        y: eventLike.clientY - box.top,
        pageX: eventLike.pageX,
        pageY: eventLike.pageY,
        isTouch:
          !event.type.startsWith('mouse') &&
          event.type !== 'contextmenu' &&
          event.type !== 'click' &&
          event.type !== 'wheel',
        preventDefault() {
          if (event.type !== 'touchstart') {
            // touchstart is passive and cannot be prevented
            _this._preventDefault(event);
          }
        }
      };
    };
    SyntheticEvent.prototype._getTouchDistance = function (p1, p2) {
      const xDiff = p1.clientX - p2.clientX;
      const yDiff = p1.clientY - p2.clientY;
      return Math.sqrt(xDiff * xDiff + yDiff * yDiff);
    };
    SyntheticEvent.prototype._preventDefault = function (event) {
      if (event.cancelable) {
        event.preventDefault();
      }
    };
    SyntheticEvent.prototype._getCoordinate = function (eventLike) {
      return {
        x: eventLike.pageX,
        y: eventLike.pageY
      };
    };
    SyntheticEvent.prototype._eventTimeStamp = function (e) {
      let _a;
      // for some reason e.timestamp is always 0 on iPad with magic mouse, so we use performance.now() as a fallback
      return (_a = e.timeStamp) !== null && _a !== void 0 ? _a : performance.now();
    };
    SyntheticEvent.prototype._touchWithId = function (touches, id) {
      for (let i = 0; i < touches.length; ++i) {
        if (touches[i].identifier === id) {
          return touches[i];
        }
      }
      return null;
    };
    return SyntheticEvent;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const Event = /** @class */ (function () {
    function Event(container, chart) {
      const _this = this;
      // 惯性滚动开始时间
      this._flingStartTime = new Date().getTime();
      // 惯性滚动定时器
      this._flingScrollRequestId = null;
      // 开始滚动时坐标点
      this._startScrollCoordinate = null;
      // 开始触摸时坐标
      this._touchCoordinate = null;
      // 是否是取消了十字光标
      this._touchCancelCrosshair = false;
      // 是否缩放过
      this._touchZoomed = false;
      // 用来记录捏合缩放的尺寸
      this._pinchScale = 1;
      this._mouseDownWidget = null;
      this._prevYAxisRange = null;
      this._xAxisStartScaleCoordinate = null;
      this._xAxisStartScaleDistance = 0;
      this._xAxisScale = 1;
      this._yAxisStartScaleDistance = 0;
      this._mouseMoveTriggerWidgetInfo = { pane: null, widget: null };
      this._boundKeyBoardDownEvent = function (event) {
        if (event.shiftKey) {
          switch (event.code) {
            case 'Equal': {
              _this._chart.getChartStore().getTimeScaleStore().zoom(0.5);
              break;
            }
            case 'Minus': {
              _this._chart.getChartStore().getTimeScaleStore().zoom(-0.5);
              break;
            }
            case 'ArrowLeft': {
              var timeScaleStore = _this._chart.getChartStore().getTimeScaleStore();
              timeScaleStore.startScroll();
              timeScaleStore.scroll(-3 * timeScaleStore.getBarSpace().bar);
              break;
            }
            case 'ArrowRight': {
              var timeScaleStore = _this._chart.getChartStore().getTimeScaleStore();
              timeScaleStore.startScroll();
              timeScaleStore.scroll(3 * timeScaleStore.getBarSpace().bar);
              break;
            }
          }
        }
      };
      this._container = container;
      this._chart = chart;
      this._event = new SyntheticEvent(container, this, {
        treatVertDragAsPageScroll() {
          return false;
        },
        treatHorzDragAsPageScroll() {
          return false;
        }
      });
      container.addEventListener('keydown', this._boundKeyBoardDownEvent);
    }
    Event.prototype.pinchStartEvent = function () {
      this._touchZoomed = true;
      this._pinchScale = 1;
      return true;
    };
    Event.prototype.pinchEvent = function (e, scale) {
      const _a = this._findWidgetByEvent(e);
      const pane = _a.pane;
      const widget = _a.widget;
      if (
        (pane === null || pane === void 0 ? void 0 : pane.getId()) !== PaneIdConstants.X_AXIS &&
        (widget === null || widget === void 0 ? void 0 : widget.getName()) === WidgetNameConstants.MAIN
      ) {
        const event_1 = this._makeWidgetEvent(e, widget);
        const zoomScale = (scale - this._pinchScale) * 5;
        this._pinchScale = scale;
        this._chart.getChartStore().getTimeScaleStore().zoom(zoomScale, { x: event_1.x, y: event_1.y });
        return true;
      }
      return false;
    };
    Event.prototype.mouseWheelHortEvent = function (_, distance) {
      const timeScaleStore = this._chart.getChartStore().getTimeScaleStore();
      timeScaleStore.startScroll();
      timeScaleStore.scroll(distance);
      return true;
    };
    Event.prototype.mouseWheelVertEvent = function (e, scale) {
      const widget = this._findWidgetByEvent(e).widget;
      const event = this._makeWidgetEvent(e, widget);
      const name = widget === null || widget === void 0 ? void 0 : widget.getName();
      if (name === WidgetNameConstants.MAIN) {
        this._chart.getChartStore().getTimeScaleStore().zoom(scale, { x: event.x, y: event.y });
        return true;
      }
      return false;
    };
    Event.prototype.mouseDownEvent = function (e) {
      let _a;
      let _b;
      const _c = this._findWidgetByEvent(e);
      const pane = _c.pane;
      const widget = _c.widget;
      this._mouseDownWidget = widget;
      if (widget !== null) {
        const event_2 = this._makeWidgetEvent(e, widget);
        const name_1 = widget.getName();
        switch (name_1) {
          case WidgetNameConstants.SEPARATOR: {
            return widget.dispatchEvent('mouseDownEvent', event_2);
          }
          case WidgetNameConstants.MAIN: {
            var range = (_a = pane.getAxisComponent().getRange()) !== null && _a !== void 0 ? _a : null;
            this._prevYAxisRange = range === null ? range : { ...range };
            this._startScrollCoordinate = { x: event_2.x, y: event_2.y };
            this._chart.getChartStore().getTimeScaleStore().startScroll();
            return widget.dispatchEvent('mouseDownEvent', event_2);
          }
          case WidgetNameConstants.X_AXIS: {
            var consumed = widget.dispatchEvent('mouseDownEvent', event_2);
            if (consumed) {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            this._xAxisStartScaleCoordinate = { x: event_2.x, y: event_2.y };
            this._xAxisStartScaleDistance = event_2.pageX;
            return consumed;
          }
          case WidgetNameConstants.Y_AXIS: {
            var consumed = widget.dispatchEvent('mouseDownEvent', event_2);
            if (consumed) {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            var range = (_b = pane.getAxisComponent().getRange()) !== null && _b !== void 0 ? _b : null;
            this._prevYAxisRange = range === null ? range : { ...range };
            this._yAxisStartScaleDistance = event_2.pageY;
            return consumed;
          }
        }
      }
      return false;
    };
    Event.prototype.mouseMoveEvent = function (e) {
      let _a;
      let _b;
      let _c;
      const _d = this._findWidgetByEvent(e);
      const pane = _d.pane;
      const widget = _d.widget;
      const event = this._makeWidgetEvent(e, widget);
      if (
        ((_a = this._mouseMoveTriggerWidgetInfo.pane) === null || _a === void 0 ? void 0 : _a.getId()) !==
          (pane === null || pane === void 0 ? void 0 : pane.getId()) ||
        ((_b = this._mouseMoveTriggerWidgetInfo.widget) === null || _b === void 0 ? void 0 : _b.getName()) !==
          (widget === null || widget === void 0 ? void 0 : widget.getName())
      ) {
        widget === null || widget === void 0 ? void 0 : widget.dispatchEvent('mouseEnterEvent', event);
        (_c = this._mouseMoveTriggerWidgetInfo.widget) === null || _c === void 0
          ? void 0
          : _c.dispatchEvent('mouseLeaveEvent', event);
        this._mouseMoveTriggerWidgetInfo = { pane, widget };
      }
      if (widget !== null) {
        const name_2 = widget.getName();
        switch (name_2) {
          case WidgetNameConstants.MAIN: {
            var consumed = widget.dispatchEvent('mouseMoveEvent', event);
            const chartStore = this._chart.getChartStore();
            let crosshair = {
              x: event.x,
              y: event.y,
              paneId: pane === null || pane === void 0 ? void 0 : pane.getId()
            };
            if (consumed && chartStore.getTooltipStore().getActiveIcon() !== null) {
              crosshair = undefined;
              if (widget !== null) {
                widget.getContainer().style.cursor = 'pointer';
              }
            }
            this._chart.getChartStore().getTooltipStore().setCrosshair(crosshair);
            return consumed;
          }
          case WidgetNameConstants.SEPARATOR:
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            var consumed = widget.dispatchEvent('mouseMoveEvent', event);
            this._chart.getChartStore().getTooltipStore().setCrosshair();
            return consumed;
          }
        }
      }
      return false;
    };
    Event.prototype.pressedMouseMoveEvent = function (e) {
      let _a;
      let _b;
      let _c;
      let _d;
      let _e;
      if (this._mouseDownWidget !== null && this._mouseDownWidget.getName() === WidgetNameConstants.SEPARATOR) {
        return this._mouseDownWidget.dispatchEvent('pressedMouseMoveEvent', e);
      }
      const _f = this._findWidgetByEvent(e);
      const pane = _f.pane;
      const widget = _f.widget;
      if (
        widget !== null &&
        ((_a = this._mouseDownWidget) === null || _a === void 0 ? void 0 : _a.getPane().getId()) ===
          (pane === null || pane === void 0 ? void 0 : pane.getId()) &&
        ((_b = this._mouseDownWidget) === null || _b === void 0 ? void 0 : _b.getName()) === widget.getName()
      ) {
        const event_3 = this._makeWidgetEvent(e, widget);
        const name_3 = widget.getName();
        switch (name_3) {
          case WidgetNameConstants.MAIN: {
            const bounding = widget.getBounding();
            var consumed = widget.dispatchEvent('pressedMouseMoveEvent', event_3);
            if (!consumed && this._startScrollCoordinate !== null) {
              var yAxis = pane.getAxisComponent();
              if (this._prevYAxisRange !== null && !yAxis.getAutoCalcTickFlag() && yAxis.getScrollZoomEnabled()) {
                const _g = this._prevYAxisRange;
                var from = _g.from;
                var to = _g.to;
                var range = _g.range;
                let distance_1;
                if (
                  (_c = yAxis === null || yAxis === void 0 ? void 0 : yAxis.isReverse()) !== null && _c !== void 0
                    ? _c
                    : false
                ) {
                  distance_1 = this._startScrollCoordinate.y - event_3.y;
                } else {
                  distance_1 = event_3.y - this._startScrollCoordinate.y;
                }
                var scale = distance_1 / bounding.height;
                var difRange = range * scale;
                var newFrom = from + difRange;
                var newTo = to + difRange;
                var newRealFrom = yAxis.convertToRealValue(newFrom);
                var newRealTo = yAxis.convertToRealValue(newTo);
                yAxis.setRange({
                  from: newFrom,
                  to: newTo,
                  range: newTo - newFrom,
                  realFrom: newRealFrom,
                  realTo: newRealTo,
                  realRange: newRealTo - newRealFrom
                });
              }
              const distance = event_3.x - this._startScrollCoordinate.x;
              this._chart.getChartStore().getTimeScaleStore().scroll(distance);
            }
            this._chart
              .getChartStore()
              .getTooltipStore()
              .setCrosshair({
                x: event_3.x,
                y: event_3.y,
                paneId: pane === null || pane === void 0 ? void 0 : pane.getId()
              });
            return consumed;
          }
          case WidgetNameConstants.X_AXIS: {
            var consumed = widget.dispatchEvent('pressedMouseMoveEvent', event_3);
            if (!consumed) {
              const xAxis = pane.getAxisComponent();
              if (
                (_d = xAxis === null || xAxis === void 0 ? void 0 : xAxis.getScrollZoomEnabled()) !== null &&
                _d !== void 0
                  ? _d
                  : true
              ) {
                var scale = this._xAxisStartScaleDistance / event_3.pageX;
                if (Number.isFinite(scale)) {
                  const zoomScale = (scale - this._xAxisScale) * 10;
                  this._xAxisScale = scale;
                  this._chart
                    .getChartStore()
                    .getTimeScaleStore()
                    .zoom(zoomScale, (_e = this._xAxisStartScaleCoordinate) !== null && _e !== void 0 ? _e : undefined);
                }
              }
            } else {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            return consumed;
          }
          case WidgetNameConstants.Y_AXIS: {
            var consumed = widget.dispatchEvent('pressedMouseMoveEvent', event_3);
            if (!consumed) {
              var yAxis = pane.getAxisComponent();
              if (this._prevYAxisRange !== null && yAxis.getScrollZoomEnabled()) {
                const _h = this._prevYAxisRange;
                var from = _h.from;
                var to = _h.to;
                var range = _h.range;
                var scale = event_3.pageY / this._yAxisStartScaleDistance;
                const newRange = range * scale;
                var difRange = (newRange - range) / 2;
                var newFrom = from - difRange;
                var newTo = to + difRange;
                var newRealFrom = yAxis.convertToRealValue(newFrom);
                var newRealTo = yAxis.convertToRealValue(newTo);
                yAxis.setRange({
                  from: newFrom,
                  to: newTo,
                  range: newRange,
                  realFrom: newRealFrom,
                  realTo: newRealTo,
                  realRange: newRealTo - newRealFrom
                });
                this._chart.adjustPaneViewport(false, true, true, true);
              }
            } else {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            return consumed;
          }
        }
      }
      return false;
    };
    Event.prototype.mouseUpEvent = function (e) {
      const widget = this._findWidgetByEvent(e).widget;
      let consumed = false;
      if (widget !== null) {
        const event_4 = this._makeWidgetEvent(e, widget);
        const name_4 = widget.getName();
        switch (name_4) {
          case WidgetNameConstants.MAIN:
          case WidgetNameConstants.SEPARATOR:
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            consumed = widget.dispatchEvent('mouseUpEvent', event_4);
            break;
          }
        }
        if (consumed) {
          this._chart.updatePane(1 /* UpdateLevel.Overlay */);
        }
      }
      this._mouseDownWidget = null;
      this._startScrollCoordinate = null;
      this._prevYAxisRange = null;
      this._xAxisStartScaleCoordinate = null;
      this._xAxisStartScaleDistance = 0;
      this._xAxisScale = 1;
      this._yAxisStartScaleDistance = 0;
      return consumed;
    };
    Event.prototype.mouseClickEvent = function (e) {
      const widget = this._findWidgetByEvent(e).widget;
      if (widget !== null) {
        const event_5 = this._makeWidgetEvent(e, widget);
        return widget.dispatchEvent('mouseClickEvent', event_5);
      }
      return false;
    };
    Event.prototype.mouseRightClickEvent = function (e) {
      const widget = this._findWidgetByEvent(e).widget;
      let consumed = false;
      if (widget !== null) {
        const event_6 = this._makeWidgetEvent(e, widget);
        const name_5 = widget.getName();
        switch (name_5) {
          case WidgetNameConstants.MAIN:
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            consumed = widget.dispatchEvent('mouseRightClickEvent', event_6);
            break;
          }
        }
        if (consumed) {
          this._chart.updatePane(1 /* UpdateLevel.Overlay */);
        }
      }
      return false;
    };
    Event.prototype.mouseDoubleClickEvent = function (e) {
      const _a = this._findWidgetByEvent(e);
      const pane = _a.pane;
      const widget = _a.widget;
      if (widget !== null) {
        const name_6 = widget.getName();
        switch (name_6) {
          case WidgetNameConstants.MAIN: {
            const event_7 = this._makeWidgetEvent(e, widget);
            return widget.dispatchEvent('mouseDoubleClickEvent', event_7);
          }
          case WidgetNameConstants.Y_AXIS: {
            const yAxis = pane.getAxisComponent();
            if (!yAxis.getAutoCalcTickFlag()) {
              yAxis.setAutoCalcTickFlag(true);
              this._chart.adjustPaneViewport(false, true, true, true);
              return true;
            }
            break;
          }
        }
      }
      return false;
    };
    Event.prototype.mouseLeaveEvent = function () {
      this._chart.getChartStore().getTooltipStore().setCrosshair();
      return true;
    };
    Event.prototype.touchStartEvent = function (e) {
      const _a = this._findWidgetByEvent(e);
      const pane = _a.pane;
      const widget = _a.widget;
      if (widget !== null) {
        const event_8 = this._makeWidgetEvent(e, widget);
        const name_7 = widget.getName();
        switch (name_7) {
          case WidgetNameConstants.MAIN: {
            const chartStore = this._chart.getChartStore();
            const tooltipStore = chartStore.getTooltipStore();
            if (widget.dispatchEvent('mouseDownEvent', event_8)) {
              this._touchCancelCrosshair = true;
              this._touchCoordinate = null;
              tooltipStore.setCrosshair(undefined, true);
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
              return true;
            }
            if (this._flingScrollRequestId !== null) {
              cancelAnimationFrame(this._flingScrollRequestId);
              this._flingScrollRequestId = null;
            }
            this._flingStartTime = new Date().getTime();
            this._startScrollCoordinate = { x: event_8.x, y: event_8.y };
            chartStore.getTimeScaleStore().startScroll();
            this._touchZoomed = false;
            if (this._touchCoordinate !== null) {
              const xDif = event_8.x - this._touchCoordinate.x;
              const yDif = event_8.y - this._touchCoordinate.y;
              const radius = Math.sqrt(xDif * xDif + yDif * yDif);
              if (radius < TOUCH_MIN_RADIUS) {
                this._touchCoordinate = { x: event_8.x, y: event_8.y };
                tooltipStore.setCrosshair({
                  x: event_8.x,
                  y: event_8.y,
                  paneId: pane === null || pane === void 0 ? void 0 : pane.getId()
                });
              } else {
                this._touchCoordinate = null;
                this._touchCancelCrosshair = true;
                tooltipStore.setCrosshair();
              }
            }
            return true;
          }
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            const consumed = widget.dispatchEvent('mouseDownEvent', event_8);
            if (consumed) {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            return consumed;
          }
        }
      }
      return false;
    };
    Event.prototype.touchMoveEvent = function (e) {
      let _a;
      let _b;
      let _c;
      const _d = this._findWidgetByEvent(e);
      const pane = _d.pane;
      const widget = _d.widget;
      if (widget !== null) {
        const event_9 = this._makeWidgetEvent(e, widget);
        const name_8 = widget.getName();
        const chartStore = this._chart.getChartStore();
        const tooltipStore = chartStore.getTooltipStore();
        switch (name_8) {
          case WidgetNameConstants.MAIN: {
            if (widget.dispatchEvent('pressedMouseMoveEvent', event_9)) {
              (_a = event_9.preventDefault) === null || _a === void 0 ? void 0 : _a.call(event_9);
              tooltipStore.setCrosshair(undefined, true);
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
              return true;
            }
            if (this._touchCoordinate !== null) {
              (_b = event_9.preventDefault) === null || _b === void 0 ? void 0 : _b.call(event_9);
              tooltipStore.setCrosshair({
                x: event_9.x,
                y: event_9.y,
                paneId: pane === null || pane === void 0 ? void 0 : pane.getId()
              });
            } else if (
              this._startScrollCoordinate !== null &&
              Math.abs(this._startScrollCoordinate.x - event_9.x) > this._startScrollCoordinate.y - event_9.y
            ) {
              const distance = event_9.x - this._startScrollCoordinate.x;
              chartStore.getTimeScaleStore().scroll(distance);
            }
            return true;
          }
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            const consumed = widget.dispatchEvent('pressedMouseMoveEvent', event_9);
            if (consumed) {
              (_c = event_9.preventDefault) === null || _c === void 0 ? void 0 : _c.call(event_9);
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
            return consumed;
          }
        }
      }
      return false;
    };
    Event.prototype.touchEndEvent = function (e) {
      const _this = this;
      const widget = this._findWidgetByEvent(e).widget;
      if (widget !== null) {
        const event_10 = this._makeWidgetEvent(e, widget);
        const name_9 = widget.getName();
        switch (name_9) {
          case WidgetNameConstants.MAIN: {
            widget.dispatchEvent('mouseUpEvent', event_10);
            if (this._startScrollCoordinate !== null) {
              const time = new Date().getTime() - this._flingStartTime;
              const distance = event_10.x - this._startScrollCoordinate.x;
              let v_1 = (distance / (time > 0 ? time : 1)) * 20;
              if (time < 200 && Math.abs(v_1) > 0) {
                const timeScaleStore_1 = this._chart.getChartStore().getTimeScaleStore();
                const flingScroll_1 = function () {
                  _this._flingScrollRequestId = requestAnimationFrame(function () {
                    timeScaleStore_1.startScroll();
                    timeScaleStore_1.scroll(v_1);
                    v_1 *= 1 - 0.025;
                    if (Math.abs(v_1) < 1) {
                      if (_this._flingScrollRequestId !== null) {
                        cancelAnimationFrame(_this._flingScrollRequestId);
                        _this._flingScrollRequestId = null;
                      }
                    } else {
                      flingScroll_1();
                    }
                  });
                };
                flingScroll_1();
              }
            }
            return true;
          }
          case WidgetNameConstants.X_AXIS:
          case WidgetNameConstants.Y_AXIS: {
            const consumed = widget.dispatchEvent('mouseUpEvent', event_10);
            if (consumed) {
              this._chart.updatePane(1 /* UpdateLevel.Overlay */);
            }
          }
        }
      }
      return false;
    };
    Event.prototype.tapEvent = function (e) {
      const _a = this._findWidgetByEvent(e);
      const pane = _a.pane;
      const widget = _a.widget;
      let consumed = false;
      if (widget !== null) {
        const event_11 = this._makeWidgetEvent(e, widget);
        const result = widget.dispatchEvent('mouseClickEvent', event_11);
        if (widget.getName() === WidgetNameConstants.MAIN) {
          const event_12 = this._makeWidgetEvent(e, widget);
          const chartStore = this._chart.getChartStore();
          const tooltipStore = chartStore.getTooltipStore();
          if (result) {
            this._touchCancelCrosshair = true;
            this._touchCoordinate = null;
            tooltipStore.setCrosshair(undefined, true);
            consumed = true;
          } else {
            if (!this._touchCancelCrosshair && !this._touchZoomed) {
              this._touchCoordinate = { x: event_12.x, y: event_12.y };
              tooltipStore.setCrosshair(
                { x: event_12.x, y: event_12.y, paneId: pane === null || pane === void 0 ? void 0 : pane.getId() },
                true
              );
              consumed = true;
            }
            this._touchCancelCrosshair = false;
          }
        }
        if (consumed || result) {
          this._chart.updatePane(1 /* UpdateLevel.Overlay */);
        }
      }
      return consumed;
    };
    Event.prototype.doubleTapEvent = function (e) {
      return this.mouseDoubleClickEvent(e);
    };
    Event.prototype.longTapEvent = function (e) {
      const _a = this._findWidgetByEvent(e);
      const pane = _a.pane;
      const widget = _a.widget;
      if (widget !== null && widget.getName() === WidgetNameConstants.MAIN) {
        const event_13 = this._makeWidgetEvent(e, widget);
        this._touchCoordinate = { x: event_13.x, y: event_13.y };
        this._chart
          .getChartStore()
          .getTooltipStore()
          .setCrosshair({
            x: event_13.x,
            y: event_13.y,
            paneId: pane === null || pane === void 0 ? void 0 : pane.getId()
          });
        return true;
      }
      return false;
    };
    Event.prototype._findWidgetByEvent = function (event) {
      let _a;
      let _b;
      let e_1;
      let e_2;
      const x = event.x;
      const y = event.y;
      const separatorPanes = this._chart.getAllSeparatorPanes();
      const separatorSize = this._chart.getChartStore().getStyles().separator.size;
      try {
        for (
          var separatorPanes_1 = __values(separatorPanes), separatorPanes_1_1 = separatorPanes_1.next();
          !separatorPanes_1_1.done;
          separatorPanes_1_1 = separatorPanes_1.next()
        ) {
          const _c = __read(separatorPanes_1_1.value, 2);
          const pane_1 = _c[1];
          var bounding = pane_1.getBounding();
          const top_1 = bounding.top - Math.round((REAL_SEPARATOR_HEIGHT - separatorSize) / 2);
          if (
            x >= bounding.left &&
            x <= bounding.left + bounding.width &&
            y >= top_1 &&
            y <= top_1 + REAL_SEPARATOR_HEIGHT
          ) {
            return { pane: pane_1, widget: pane_1.getWidget() };
          }
        }
      } catch (e_1_1) {
        e_1 = { error: e_1_1 };
      } finally {
        try {
          if (separatorPanes_1_1 && !separatorPanes_1_1.done && (_a = separatorPanes_1.return))
            _a.call(separatorPanes_1);
        } finally {
          if (e_1) throw e_1.error;
        }
      }
      const drawPanes = this._chart.getAllDrawPanes();
      let pane = null;
      try {
        for (
          var drawPanes_1 = __values(drawPanes), drawPanes_1_1 = drawPanes_1.next();
          !drawPanes_1_1.done;
          drawPanes_1_1 = drawPanes_1.next()
        ) {
          const p = drawPanes_1_1.value;
          var bounding = p.getBounding();
          if (
            x >= bounding.left &&
            x <= bounding.left + bounding.width &&
            y >= bounding.top &&
            y <= bounding.top + bounding.height
          ) {
            pane = p;
            break;
          }
        }
      } catch (e_2_1) {
        e_2 = { error: e_2_1 };
      } finally {
        try {
          if (drawPanes_1_1 && !drawPanes_1_1.done && (_b = drawPanes_1.return)) _b.call(drawPanes_1);
        } finally {
          if (e_2) throw e_2.error;
        }
      }
      let widget = null;
      if (pane !== null) {
        if (widget === null) {
          const mainWidget = pane.getMainWidget();
          const mainBounding = mainWidget.getBounding();
          if (
            x >= mainBounding.left &&
            x <= mainBounding.left + mainBounding.width &&
            y >= mainBounding.top &&
            y <= mainBounding.top + mainBounding.height
          ) {
            widget = mainWidget;
          }
        }
        if (widget === null) {
          const yAxisWidget = pane.getYAxisWidget();
          if (yAxisWidget !== null) {
            const yAxisBounding = yAxisWidget.getBounding();
            if (
              x >= yAxisBounding.left &&
              x <= yAxisBounding.left + yAxisBounding.width &&
              y >= yAxisBounding.top &&
              y <= yAxisBounding.top + yAxisBounding.height
            ) {
              widget = yAxisWidget;
            }
          }
        }
      }
      return { pane, widget };
    };
    Event.prototype._makeWidgetEvent = function (event, widget) {
      let _a;
      let _b;
      let _c;
      const bounding =
        (_a = widget === null || widget === void 0 ? void 0 : widget.getBounding()) !== null && _a !== void 0
          ? _a
          : null;
      return {
        ...event,
        x:
          event.x -
          ((_b = bounding === null || bounding === void 0 ? void 0 : bounding.left) !== null && _b !== void 0 ? _b : 0),
        y:
          event.y -
          ((_c = bounding === null || bounding === void 0 ? void 0 : bounding.top) !== null && _c !== void 0 ? _c : 0)
      };
    };
    Event.prototype.destroy = function () {
      this._container.removeEventListener('keydown', this._boundKeyBoardDownEvent);
      this._event.destroy();
    };
    return Event;
  })();

  /**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  exports.DomPosition = void 0;
  (function (DomPosition) {
    DomPosition.Root = 'root';
    DomPosition.Main = 'main';
    DomPosition.YAxis = 'yAxis';
  })((exports.DomPosition ||= {}));
  const ChartImp = /** @class */ (function () {
    function ChartImp(container, options) {
      this._drawPanes = [];
      this._separatorPanes = new Map();
      this._initContainer(container);
      this._chartEvent = new Event(this._chartContainer, this);
      this._chartStore = new ChartStore(this, options);
      this._initPanes(options);
      this.adjustPaneViewport(true, true, true);
    }
    ChartImp.prototype._initContainer = function (container) {
      this._container = container;
      this._chartContainer = createDom('div', {
        position: 'relative',
        width: '100%',
        outline: 'none',
        borderStyle: 'none',
        cursor: 'crosshair',
        boxSizing: 'border-box',
        userSelect: 'none',
        webkitUserSelect: 'none',
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
        msUserSelect: 'none',
        MozUserSelect: 'none',
        webkitTapHighlightColor: 'transparent'
      });
      this._chartContainer.tabIndex = 1;
      container.appendChild(this._chartContainer);
    };
    ChartImp.prototype._initPanes = function (options) {
      const _this = this;
      let _a;
      const layout =
        (_a = options === null || options === void 0 ? void 0 : options.layout) !== null && _a !== void 0
          ? _a
          : [{ type: 'candle' /* LayoutChildType.Candle */ }];
      let candlePaneInitialized = false;
      let xAxisPaneInitialized = false;
      const createXAxisPane = function (ops) {
        if (!xAxisPaneInitialized) {
          const pane = _this._createPane(XAxisPane, PaneIdConstants.X_AXIS, ops !== null && ops !== void 0 ? ops : {});
          _this._xAxisPane = pane;
          xAxisPaneInitialized = true;
        }
      };
      layout.forEach(function (child) {
        let _a;
        let _b;
        let _c;
        switch (child.type) {
          case 'candle' /* LayoutChildType.Candle */: {
            if (!candlePaneInitialized) {
              const paneOptions_1 = (_a = child.options) !== null && _a !== void 0 ? _a : {};
              merge(paneOptions_1, { id: PaneIdConstants.CANDLE });
              _this._candlePane = _this._createPane(CandlePane, PaneIdConstants.CANDLE, paneOptions_1);
              var content = (_b = child.content) !== null && _b !== void 0 ? _b : [];
              content.forEach(function (v) {
                _this.createIndicator(v, true, paneOptions_1);
              });
              candlePaneInitialized = true;
            }
            break;
          }
          case 'indicator' /* LayoutChildType.Indicator */: {
            var content = (_c = child.content) !== null && _c !== void 0 ? _c : [];
            if (content.length > 0) {
              let paneId_1;
              content.forEach(function (v) {
                if (isValid(paneId_1)) {
                  _this.createIndicator(v, true, { id: paneId_1 });
                } else {
                  paneId_1 = _this.createIndicator(v, true, child.options);
                }
              });
            }
            break;
          }
          case 'xAxis' /* LayoutChildType.XAxis */: {
            createXAxisPane(child.options);
            break;
          }
        }
      });
      createXAxisPane({ position: 'bottom' /* PanePosition.Bottom */ });
    };
    ChartImp.prototype._createPane = function (DrawPaneClass, id, options) {
      let index = null;
      let pane = null;
      const position = options === null || options === void 0 ? void 0 : options.position;
      switch (position) {
        case 'top' /* PanePosition.Top */: {
          const firstPane = this._drawPanes[0];
          if (isValid(firstPane)) {
            pane = new DrawPaneClass(
              this._chartContainer,
              firstPane.getContainer(),
              this,
              id,
              options !== null && options !== void 0 ? options : {}
            );
            index = 0;
          }
          break;
        }
        case 'bottom' /* PanePosition.Bottom */: {
          break;
        }
        default: {
          for (let i = this._drawPanes.length - 1; i > -1; i--) {
            const p = this._drawPanes[i];
            const prevP = this._drawPanes[i - 1];
            if (
              (p === null || p === void 0 ? void 0 : p.getOptions().position) === 'bottom' /* PanePosition.Bottom */ &&
              (prevP === null || prevP === void 0 ? void 0 : prevP.getOptions().position) !==
                'bottom' /* PanePosition.Bottom */
            ) {
              pane = new DrawPaneClass(
                this._chartContainer,
                p.getContainer(),
                this,
                id,
                options !== null && options !== void 0 ? options : {}
              );
              index = i;
              break;
            }
          }
        }
      }
      if (!isValid(pane)) {
        pane = new DrawPaneClass(
          this._chartContainer,
          null,
          this,
          id,
          options !== null && options !== void 0 ? options : {}
        );
      }
      let newIndex;
      if (isNumber(index)) {
        this._drawPanes.splice(index, 0, pane);
        newIndex = index;
      } else {
        this._drawPanes.push(pane);
        newIndex = this._drawPanes.length - 1;
      }
      if (pane.getId() !== PaneIdConstants.X_AXIS) {
        let nextPane = this._drawPanes[newIndex + 1];
        if (isValid(nextPane)) {
          if (nextPane.getId() === PaneIdConstants.X_AXIS) {
            nextPane = this._drawPanes[newIndex + 2];
          }
        }
        if (isValid(nextPane)) {
          var separatorPane = this._separatorPanes.get(nextPane);
          if (isValid(separatorPane)) {
            separatorPane.setTopPane(pane);
          } else {
            separatorPane = new SeparatorPane(this._chartContainer, nextPane.getContainer(), this, '', pane, nextPane);
            this._separatorPanes.set(nextPane, separatorPane);
          }
        }
        let prevPane = this._drawPanes[newIndex - 1];
        if (isValid(prevPane)) {
          if (prevPane.getId() === PaneIdConstants.X_AXIS) {
            prevPane = this._drawPanes[newIndex - 2];
          }
        }
        if (isValid(prevPane)) {
          var separatorPane = new SeparatorPane(this._chartContainer, pane.getContainer(), this, '', prevPane, pane);
          this._separatorPanes.set(pane, separatorPane);
        }
      }
      return pane;
    };
    ChartImp.prototype._measurePaneHeight = function () {
      const _this = this;
      let _a;
      const totalHeight = Math.floor(this._container.clientHeight);
      const separatorSize = this._chartStore.getStyles().separator.size;
      const xAxisHeight = this._xAxisPane.getAxisComponent().getAutoSize();
      let paneExcludeXAxisHeight = totalHeight - xAxisHeight - this._separatorPanes.size * separatorSize;
      if (paneExcludeXAxisHeight < 0) {
        paneExcludeXAxisHeight = 0;
      }
      let indicatorPaneTotalHeight = 0;
      this._drawPanes.forEach(function (pane) {
        if (pane.getId() !== PaneIdConstants.CANDLE && pane.getId() !== PaneIdConstants.X_AXIS) {
          let paneHeight = pane.getBounding().height;
          const paneMinHeight = pane.getOptions().minHeight;
          if (paneHeight < paneMinHeight) {
            paneHeight = paneMinHeight;
          }
          if (indicatorPaneTotalHeight + paneHeight > paneExcludeXAxisHeight) {
            indicatorPaneTotalHeight = paneExcludeXAxisHeight;
            paneHeight = Math.max(paneExcludeXAxisHeight - indicatorPaneTotalHeight, 0);
          } else {
            indicatorPaneTotalHeight += paneHeight;
          }
          pane.setBounding({ height: paneHeight });
        }
      });
      const candlePaneHeight = paneExcludeXAxisHeight - indicatorPaneTotalHeight;
      (_a = this._candlePane) === null || _a === void 0 ? void 0 : _a.setBounding({ height: candlePaneHeight });
      this._xAxisPane.setBounding({ height: xAxisHeight });
      let top = 0;
      this._drawPanes.forEach(function (pane) {
        const separatorPane = _this._separatorPanes.get(pane);
        if (isValid(separatorPane)) {
          separatorPane.setBounding({ height: separatorSize, top });
          top += separatorSize;
        }
        pane.setBounding({ top });
        top += pane.getBounding().height;
      });
    };
    ChartImp.prototype._measurePaneWidth = function () {
      const _this = this;
      const totalWidth = Math.floor(this._container.clientWidth);
      const styles = this._chartStore.getStyles();
      const yAxisStyles = styles.yAxis;
      const isYAxisLeft = yAxisStyles.position === exports.YAxisPosition.Left;
      const isOutside = !yAxisStyles.inside;
      let mainWidth = 0;
      let yAxisWidth = 0;
      let yAxisLeft = 0;
      let mainLeft = 0;
      this._drawPanes.forEach(function (pane) {
        if (pane.getId() !== PaneIdConstants.X_AXIS) {
          yAxisWidth = Math.max(yAxisWidth, pane.getAxisComponent().getAutoSize());
        }
      });
      if (yAxisWidth > totalWidth) {
        yAxisWidth = totalWidth;
      }
      if (isOutside) {
        mainWidth = totalWidth - yAxisWidth;
        if (isYAxisLeft) {
          yAxisLeft = 0;
          mainLeft = yAxisWidth;
        } else {
          yAxisLeft = totalWidth - yAxisWidth;
          mainLeft = 0;
        }
      } else {
        mainWidth = totalWidth;
        mainLeft = 0;
        if (isYAxisLeft) {
          yAxisLeft = 0;
        } else {
          yAxisLeft = totalWidth - yAxisWidth;
        }
      }
      this._chartStore.getTimeScaleStore().setTotalBarSpace(mainWidth);
      const paneBounding = { width: totalWidth };
      const mainBounding = { width: mainWidth, left: mainLeft };
      const yAxisBounding = { width: yAxisWidth, left: yAxisLeft };
      const separatorFill = styles.separator.fill;
      let separatorBounding;
      if (isOutside && !separatorFill) {
        separatorBounding = mainBounding;
      } else {
        separatorBounding = paneBounding;
      }
      this._drawPanes.forEach(function (pane) {
        let _a;
        (_a = _this._separatorPanes.get(pane)) === null || _a === void 0 ? void 0 : _a.setBounding(separatorBounding);
        pane.setBounding(paneBounding, mainBounding, yAxisBounding);
      });
    };
    ChartImp.prototype._setPaneOptions = function (options, forceShouldAdjust) {
      let _a;
      let _b;
      if (isString(options.id)) {
        const pane = this.getDrawPaneById(options.id);
        let shouldMeasureHeight = false;
        if (pane !== null) {
          let shouldAdjust = forceShouldAdjust;
          if (options.id !== PaneIdConstants.CANDLE && isNumber(options.height) && options.height > 0) {
            const minHeight = Math.max(
              (_a = options.minHeight) !== null && _a !== void 0 ? _a : pane.getOptions().minHeight,
              0
            );
            const height = Math.max(minHeight, options.height);
            pane.setBounding({ height });
            shouldAdjust = true;
            shouldMeasureHeight = true;
          }
          if (
            isString((_b = options.axisOptions) === null || _b === void 0 ? void 0 : _b.name) ||
            isValid(options.gap)
          ) {
            shouldAdjust = true;
          }
          pane.setOptions(options);
          if (shouldAdjust) {
            this.adjustPaneViewport(shouldMeasureHeight, true, true, true, true);
          }
        }
      }
    };
    ChartImp.prototype.getDrawPaneById = function (paneId) {
      if (paneId === PaneIdConstants.CANDLE) {
        return this._candlePane;
      }
      if (paneId === PaneIdConstants.X_AXIS) {
        return this._xAxisPane;
      }
      const pane = this._drawPanes.find(function (p) {
        return p.getId() === paneId;
      });
      return pane !== null && pane !== void 0 ? pane : null;
    };
    ChartImp.prototype.getContainer = function () {
      return this._container;
    };
    ChartImp.prototype.getChartStore = function () {
      return this._chartStore;
    };
    ChartImp.prototype.getXAxisPane = function () {
      return this._xAxisPane;
    };
    ChartImp.prototype.getAllDrawPanes = function () {
      return this._drawPanes;
    };
    ChartImp.prototype.getAllSeparatorPanes = function () {
      return this._separatorPanes;
    };
    ChartImp.prototype.adjustPaneViewport = function (
      shouldMeasureHeight,
      shouldMeasureWidth,
      shouldUpdate,
      shouldAdjustYAxis,
      shouldForceAdjustYAxis
    ) {
      if (shouldMeasureHeight) {
        this._measurePaneHeight();
      }
      let forceMeasureWidth = shouldMeasureWidth;
      const adjustYAxis = shouldAdjustYAxis !== null && shouldAdjustYAxis !== void 0 ? shouldAdjustYAxis : false;
      const forceAdjustYAxis =
        shouldForceAdjustYAxis !== null && shouldForceAdjustYAxis !== void 0 ? shouldForceAdjustYAxis : false;
      if (adjustYAxis || forceAdjustYAxis) {
        this._drawPanes.forEach(function (pane) {
          const adjust = pane.getAxisComponent().buildTicks(forceAdjustYAxis);
          if (!forceMeasureWidth) {
            forceMeasureWidth = adjust;
          }
        });
      }
      if (forceMeasureWidth) {
        this._measurePaneWidth();
      }
      if (shouldUpdate !== null && shouldUpdate !== void 0 ? shouldUpdate : false) {
        this._xAxisPane.getAxisComponent().buildTicks(true);
        this.updatePane(4 /* UpdateLevel.All */);
      }
    };
    ChartImp.prototype.updatePane = function (level, paneId) {
      if (isValid(paneId)) {
        const pane = this.getDrawPaneById(paneId);
        pane === null || pane === void 0 ? void 0 : pane.update(level);
      } else {
        this._separatorPanes.forEach(function (pane) {
          pane.update(level);
        });
        this._drawPanes.forEach(function (pane) {
          pane.update(level);
        });
      }
    };
    ChartImp.prototype.crosshairChange = function (crosshair) {
      const _this = this;
      const actionStore = this._chartStore.getActionStore();
      if (actionStore.has(exports.ActionType.OnCrosshairChange)) {
        const indicatorData_1 = {};
        this._drawPanes.forEach(function (pane) {
          const id = pane.getId();
          const paneIndicatorData = {};
          const indicators = _this._chartStore.getIndicatorStore().getInstances(id);
          indicators.forEach(function (indicator) {
            let _a;
            const result = indicator.result;
            paneIndicatorData[indicator.name] =
              result[(_a = crosshair.dataIndex) !== null && _a !== void 0 ? _a : result.length - 1];
          });
          indicatorData_1[id] = paneIndicatorData;
        });
        if (isString(crosshair.paneId)) {
          actionStore.execute(exports.ActionType.OnCrosshairChange, { ...crosshair, indicatorData: indicatorData_1 });
        }
      }
    };
    ChartImp.prototype.getDom = function (paneId, position) {
      let _a;
      let _b;
      if (isString(paneId)) {
        const pane = this.getDrawPaneById(paneId);
        if (pane !== null) {
          const pos = position !== null && position !== void 0 ? position : exports.DomPosition.Root;
          switch (pos) {
            case exports.DomPosition.Root: {
              return pane.getContainer();
            }
            case exports.DomPosition.Main: {
              return pane.getMainWidget().getContainer();
            }
            case exports.DomPosition.YAxis: {
              return (_b = (_a = pane.getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getContainer()) !==
                null && _b !== void 0
                ? _b
                : null;
            }
          }
        }
      } else {
        return this._chartContainer;
      }
      return null;
    };
    ChartImp.prototype.getSize = function (paneId, position) {
      let _a;
      let _b;
      if (isValid(paneId)) {
        const pane = this.getDrawPaneById(paneId);
        if (pane !== null) {
          const pos = position !== null && position !== void 0 ? position : exports.DomPosition.Root;
          switch (pos) {
            case exports.DomPosition.Root: {
              return pane.getBounding();
            }
            case exports.DomPosition.Main: {
              return pane.getMainWidget().getBounding();
            }
            case exports.DomPosition.YAxis: {
              return (_b = (_a = pane.getYAxisWidget()) === null || _a === void 0 ? void 0 : _a.getBounding()) !==
                null && _b !== void 0
                ? _b
                : null;
            }
          }
        }
      } else {
        return {
          width: Math.floor(this._chartContainer.clientWidth),
          height: Math.floor(this._chartContainer.clientHeight),
          left: 0,
          top: 0,
          right: 0,
          bottom: 0
        };
      }
      return null;
    };
    ChartImp.prototype.setStyles = function (styles) {
      let _a;
      let _b;
      this._chartStore.setOptions({ styles });
      let realStyles;
      if (isString(styles)) {
        realStyles = getStyles(styles);
      } else {
        realStyles = styles;
      }
      if (
        isValid(
          (_a = realStyles === null || realStyles === void 0 ? void 0 : realStyles.yAxis) === null || _a === void 0
            ? void 0
            : _a.type
        )
      ) {
        (_b = this._candlePane) === null || _b === void 0 ? void 0 : _b.getAxisComponent().setAutoCalcTickFlag(true);
      }
      this.adjustPaneViewport(true, true, true, true, true);
    };
    ChartImp.prototype.getStyles = function () {
      return this._chartStore.getStyles();
    };
    ChartImp.prototype.setLocale = function (locale) {
      this._chartStore.setOptions({ locale });
      this.adjustPaneViewport(true, true, true, true, true);
    };
    ChartImp.prototype.getLocale = function () {
      return this._chartStore.getLocale();
    };
    ChartImp.prototype.setCustomApi = function (customApi) {
      this._chartStore.setOptions({ customApi });
      this.adjustPaneViewport(true, true, true, true, true);
    };
    ChartImp.prototype.setPriceVolumePrecision = function (pricePrecision, volumePrecision) {
      this._chartStore.setPrecision({ price: pricePrecision, volume: volumePrecision });
    };
    ChartImp.prototype.getPriceVolumePrecision = function () {
      return this._chartStore.getPrecision();
    };
    ChartImp.prototype.setTimezone = function (timezone) {
      this._chartStore.setOptions({ timezone });
      this._xAxisPane.getAxisComponent().buildTicks(true);
      this._xAxisPane.update(3 /* UpdateLevel.Drawer */);
    };
    ChartImp.prototype.getTimezone = function () {
      return this._chartStore.getTimeScaleStore().getTimezone();
    };
    ChartImp.prototype.setOffsetRightDistance = function (distance) {
      this._chartStore.getTimeScaleStore().setOffsetRightDistance(distance, true);
    };
    ChartImp.prototype.getOffsetRightDistance = function () {
      return this._chartStore.getTimeScaleStore().getOffsetRightDistance();
    };
    ChartImp.prototype.setMaxOffsetLeftDistance = function (distance) {
      if (distance < 0) {
        logWarn('setMaxOffsetLeftDistance', 'distance', 'distance must greater than zero!!!');
        return;
      }
      this._chartStore.getTimeScaleStore().setMaxOffsetLeftDistance(distance);
    };
    ChartImp.prototype.setMaxOffsetRightDistance = function (distance) {
      if (distance < 0) {
        logWarn('setMaxOffsetRightDistance', 'distance', 'distance must greater than zero!!!');
        return;
      }
      this._chartStore.getTimeScaleStore().setMaxOffsetRightDistance(distance);
    };
    ChartImp.prototype.setLeftMinVisibleBarCount = function (barCount) {
      if (barCount < 0) {
        logWarn('setLeftMinVisibleBarCount', 'barCount', 'barCount must greater than zero!!!');
        return;
      }
      this._chartStore.getTimeScaleStore().setLeftMinVisibleBarCount(Math.ceil(barCount));
    };
    ChartImp.prototype.setRightMinVisibleBarCount = function (barCount) {
      if (barCount < 0) {
        logWarn('setRightMinVisibleBarCount', 'barCount', 'barCount must greater than zero!!!');
        return;
      }
      this._chartStore.getTimeScaleStore().setRightMinVisibleBarCount(Math.ceil(barCount));
    };
    ChartImp.prototype.setBarSpace = function (space) {
      this._chartStore.getTimeScaleStore().setBarSpace(space);
    };
    ChartImp.prototype.getBarSpace = function () {
      return this._chartStore.getTimeScaleStore().getBarSpace().bar;
    };
    ChartImp.prototype.getVisibleRange = function () {
      return this._chartStore.getTimeScaleStore().getVisibleRange();
    };
    ChartImp.prototype.clearData = function () {
      this._chartStore.clear();
    };
    ChartImp.prototype.getDataList = function () {
      return this._chartStore.getDataList();
    };
    ChartImp.prototype.applyNewData = function (data, more, callback) {
      if (isValid(callback)) {
        logWarn(
          'applyNewData',
          '',
          "param `callback` has been deprecated since version 9.8.0, use `subscribeAction('onDataReady')` instead."
        );
      }
      this._chartStore
        .addData(data, LoadDataType.Init, more)
        .then(function () {})
        .catch(function () {})
        .finally(function () {
          callback === null || callback === void 0 ? void 0 : callback();
        });
    };
    /**
     * @deprecated
     * Since v9.8.0 deprecated, since v10 removed
     */
    ChartImp.prototype.applyMoreData = function (data, more, callback) {
      logWarn('', '', 'Api `applyMoreData` has been deprecated since version 9.8.0.');
      this._chartStore
        .addData(data, LoadDataType.Forward, more !== null && more !== void 0 ? more : true)
        .then(function () {})
        .catch(function () {})
        .finally(function () {
          callback === null || callback === void 0 ? void 0 : callback();
        });
    };
    ChartImp.prototype.updateData = function (data, callback) {
      if (isValid(callback)) {
        logWarn(
          'updateData',
          '',
          "param `callback` has been deprecated since version 9.8.0, use `subscribeAction('onDataReady')` instead."
        );
      }
      this._chartStore
        .addData(data)
        .then(function () {})
        .catch(function () {})
        .finally(function () {
          callback === null || callback === void 0 ? void 0 : callback();
        });
    };
    /**
     * @deprecated
     * Since v9.8.0 deprecated, since v10 removed
     */
    ChartImp.prototype.loadMore = function (cb) {
      logWarn('', '', 'Api `loadMore` has been deprecated since version 9.8.0, use `setLoadDataCallback` instead.');
      this._chartStore.setLoadMoreCallback(cb);
    };
    ChartImp.prototype.setLoadDataCallback = function (cb) {
      this._chartStore.setLoadDataCallback(cb);
    };
    ChartImp.prototype.createIndicator = function (value, isStack, paneOptions, callback) {
      const _this = this;
      let _a;
      const indicator = isString(value) ? { name: value } : value;
      if (getIndicatorClass(indicator.name) === null) {
        logWarn(
          'createIndicator',
          'value',
          'indicator not supported, you may need to use registerIndicator to add one!!!'
        );
        return null;
      }
      let paneId = paneOptions === null || paneOptions === void 0 ? void 0 : paneOptions.id;
      const currentPane = this.getDrawPaneById(paneId !== null && paneId !== void 0 ? paneId : '');
      if (currentPane !== null) {
        this._chartStore
          .getIndicatorStore()
          .addInstance(
            indicator,
            paneId !== null && paneId !== void 0 ? paneId : '',
            isStack !== null && isStack !== void 0 ? isStack : false
          )
          .then(function (_) {
            let _a;
            _this._setPaneOptions(
              paneOptions !== null && paneOptions !== void 0 ? paneOptions : {},
              (_a = currentPane.getAxisComponent().buildTicks(true)) !== null && _a !== void 0 ? _a : false
            );
          })
          .catch(function (_) {});
      } else {
        paneId !== null && paneId !== void 0 ? paneId : (paneId = createId(PaneIdConstants.INDICATOR));
        const pane = this._createPane(
          IndicatorPane,
          paneId,
          paneOptions !== null && paneOptions !== void 0 ? paneOptions : {}
        );
        const height =
          (_a = paneOptions === null || paneOptions === void 0 ? void 0 : paneOptions.height) !== null && _a !== void 0
            ? _a
            : PANE_DEFAULT_HEIGHT;
        pane.setBounding({ height });
        void this._chartStore
          .getIndicatorStore()
          .addInstance(indicator, paneId, isStack !== null && isStack !== void 0 ? isStack : false)
          .finally(function () {
            _this.adjustPaneViewport(true, true, true, true, true);
            callback === null || callback === void 0 ? void 0 : callback();
          });
      }
      return paneId !== null && paneId !== void 0 ? paneId : null;
    };
    ChartImp.prototype.overrideIndicator = function (override, paneId, callback) {
      const _this = this;
      this._chartStore
        .getIndicatorStore()
        .override(override, paneId !== null && paneId !== void 0 ? paneId : null)
        .then(function (_a) {
          const _b = __read(_a, 2);
          const onlyUpdateFlag = _b[0];
          const resizeFlag = _b[1];
          if (onlyUpdateFlag || resizeFlag) {
            _this.adjustPaneViewport(false, resizeFlag, true, resizeFlag);
            callback === null || callback === void 0 ? void 0 : callback();
          }
        })
        .catch(function () {});
    };
    ChartImp.prototype.getIndicatorByPaneId = function (paneId, name) {
      return this._chartStore.getIndicatorStore().getInstanceByPaneId(paneId, name);
    };
    ChartImp.prototype.removeIndicator = function (paneId, name) {
      let _a;
      let e_1;
      let _b;
      const indicatorStore = this._chartStore.getIndicatorStore();
      const removed = indicatorStore.removeInstance(paneId, name);
      if (removed) {
        let shouldMeasureHeight = false;
        if (paneId !== PaneIdConstants.CANDLE) {
          if (!indicatorStore.hasInstances(paneId)) {
            const pane = this.getDrawPaneById(paneId);
            const index = this._drawPanes.findIndex(function (p) {
              return p.getId() === paneId;
            });
            if (pane !== null) {
              shouldMeasureHeight = true;
              const separatorPane = this._separatorPanes.get(pane);
              if (isValid(separatorPane)) {
                const topPane =
                  separatorPane === null || separatorPane === void 0 ? void 0 : separatorPane.getTopPane();
                try {
                  for (var _c = __values(this._separatorPanes), _d = _c.next(); !_d.done; _d = _c.next()) {
                    const item = _d.value;
                    if (item[1].getTopPane().getId() === pane.getId()) {
                      item[1].setTopPane(topPane);
                      break;
                    }
                  }
                } catch (e_1_1) {
                  e_1 = { error: e_1_1 };
                } finally {
                  try {
                    if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
                  } finally {
                    if (e_1) throw e_1.error;
                  }
                }
                separatorPane.destroy();
                this._separatorPanes.delete(pane);
              }
              this._drawPanes.splice(index, 1);
              pane.destroy();
              let firstPane = this._drawPanes[0];
              if (isValid(firstPane)) {
                if (firstPane.getId() === PaneIdConstants.X_AXIS) {
                  firstPane = this._drawPanes[1];
                }
              }
              (_b = this._separatorPanes.get(firstPane)) === null || _b === void 0 ? void 0 : _b.destroy();
              this._separatorPanes.delete(firstPane);
            }
          }
        }
        this.adjustPaneViewport(shouldMeasureHeight, true, true, true, true);
      }
    };
    ChartImp.prototype.createOverlay = function (value, paneId) {
      let overlays = [];
      if (isString(value)) {
        overlays = [{ name: value }];
      } else if (isArray(value)) {
        overlays = value.map(function (v) {
          if (isString(v)) {
            return { name: v };
          }
          return v;
        });
      } else {
        const overlay = value;
        overlays = [overlay];
      }
      let appointPaneFlag = true;
      if (!isValid(paneId) || this.getDrawPaneById(paneId) === null) {
        paneId = PaneIdConstants.CANDLE;
        appointPaneFlag = false;
      }
      const ids = this._chartStore.getOverlayStore().addInstances(overlays, paneId, appointPaneFlag);
      if (isArray(value)) {
        return ids;
      }
      return ids[0];
    };
    ChartImp.prototype.getOverlayById = function (id) {
      return this._chartStore.getOverlayStore().getInstanceById(id);
    };
    ChartImp.prototype.overrideOverlay = function (override) {
      this._chartStore.getOverlayStore().override(override);
    };
    ChartImp.prototype.removeOverlay = function (remove) {
      let overlayRemove;
      if (isValid(remove)) {
        if (isString(remove)) {
          overlayRemove = { id: remove };
        } else {
          overlayRemove = remove;
        }
      }
      this._chartStore.getOverlayStore().removeInstance(overlayRemove);
    };
    ChartImp.prototype.setPaneOptions = function (options) {
      this._setPaneOptions(options, false);
    };
    ChartImp.prototype.setZoomEnabled = function (enabled) {
      this._chartStore.getTimeScaleStore().setZoomEnabled(enabled);
    };
    ChartImp.prototype.isZoomEnabled = function () {
      return this._chartStore.getTimeScaleStore().getZoomEnabled();
    };
    ChartImp.prototype.setScrollEnabled = function (enabled) {
      this._chartStore.getTimeScaleStore().setScrollEnabled(enabled);
    };
    ChartImp.prototype.isScrollEnabled = function () {
      return this._chartStore.getTimeScaleStore().getScrollEnabled();
    };
    ChartImp.prototype.scrollByDistance = function (distance, animationDuration) {
      const duration = isNumber(animationDuration) && animationDuration > 0 ? animationDuration : 0;
      const timeScaleStore = this._chartStore.getTimeScaleStore();
      timeScaleStore.startScroll();
      if (duration > 0) {
        const animation = new Animation({ duration });
        animation.doFrame(function (frameTime) {
          const progressDistance = distance * (frameTime / duration);
          timeScaleStore.scroll(progressDistance);
        });
        animation.start();
      } else {
        timeScaleStore.scroll(distance);
      }
    };
    ChartImp.prototype.scrollToRealTime = function (animationDuration) {
      const timeScaleStore = this._chartStore.getTimeScaleStore();
      const barSpace = timeScaleStore.getBarSpace().bar;
      const difBarCount =
        timeScaleStore.getLastBarRightSideDiffBarCount() - timeScaleStore.getInitialOffsetRightDistance() / barSpace;
      const distance = difBarCount * barSpace;
      this.scrollByDistance(distance, animationDuration);
    };
    ChartImp.prototype.scrollToDataIndex = function (dataIndex, animationDuration) {
      const timeScaleStore = this._chartStore.getTimeScaleStore();
      const distance =
        (timeScaleStore.getLastBarRightSideDiffBarCount() + (this.getDataList().length - 1 - dataIndex)) *
        timeScaleStore.getBarSpace().bar;
      this.scrollByDistance(distance, animationDuration);
    };
    ChartImp.prototype.scrollToTimestamp = function (timestamp, animationDuration) {
      const dataIndex = binarySearchNearest(this.getDataList(), 'timestamp', timestamp);
      this.scrollToDataIndex(dataIndex, animationDuration);
    };
    ChartImp.prototype.zoomAtCoordinate = function (scale, coordinate, animationDuration) {
      const duration = isNumber(animationDuration) && animationDuration > 0 ? animationDuration : 0;
      const timeScaleStore = this._chartStore.getTimeScaleStore();
      const barSpace = timeScaleStore.getBarSpace().bar;
      const scaleBarSpace = barSpace * scale;
      const difSpace = scaleBarSpace - barSpace;
      if (duration > 0) {
        let prevProgressBarSpace_1 = 0;
        const animation = new Animation({ duration });
        animation.doFrame(function (frameTime) {
          const progressBarSpace = difSpace * (frameTime / duration);
          const scale =
            ((progressBarSpace - prevProgressBarSpace_1) / timeScaleStore.getBarSpace().bar) * SCALE_MULTIPLIER;
          timeScaleStore.zoom(scale, coordinate);
          prevProgressBarSpace_1 = progressBarSpace;
        });
        animation.start();
      } else {
        timeScaleStore.zoom((difSpace / barSpace) * SCALE_MULTIPLIER, coordinate);
      }
    };
    ChartImp.prototype.zoomAtDataIndex = function (scale, dataIndex, animationDuration) {
      const x = this._chartStore.getTimeScaleStore().dataIndexToCoordinate(dataIndex);
      this.zoomAtCoordinate(scale, { x, y: 0 }, animationDuration);
    };
    ChartImp.prototype.zoomAtTimestamp = function (scale, timestamp, animationDuration) {
      const dataIndex = binarySearchNearest(this.getDataList(), 'timestamp', timestamp);
      this.zoomAtDataIndex(scale, dataIndex, animationDuration);
    };
    ChartImp.prototype.convertToPixel = function (points, finder) {
      let _a;
      const _b = finder.paneId;
      const paneId = _b === void 0 ? PaneIdConstants.CANDLE : _b;
      const _c = finder.absolute;
      const absolute = _c === void 0 ? false : _c;
      let coordinates = [];
      if (paneId !== PaneIdConstants.X_AXIS) {
        const pane = this.getDrawPaneById(paneId);
        if (pane !== null) {
          const timeScaleStore_1 = this._chartStore.getTimeScaleStore();
          const bounding_1 = pane.getBounding();
          const ps = [].concat(points);
          const xAxis_1 = this._xAxisPane.getAxisComponent();
          const yAxis_1 = pane.getAxisComponent();
          coordinates = ps.map(function (point) {
            const coordinate = {};
            let dataIndex = point.dataIndex;
            if (isNumber(point.timestamp)) {
              dataIndex = timeScaleStore_1.timestampToDataIndex(point.timestamp);
            }
            if (isNumber(dataIndex)) {
              coordinate.x = xAxis_1 === null || xAxis_1 === void 0 ? void 0 : xAxis_1.convertToPixel(dataIndex);
            }
            if (isNumber(point.value)) {
              const y = yAxis_1 === null || yAxis_1 === void 0 ? void 0 : yAxis_1.convertToPixel(point.value);
              coordinate.y = absolute ? bounding_1.top + y : y;
            }
            return coordinate;
          });
        }
      }
      return isArray(points) ? coordinates : (_a = coordinates[0]) !== null && _a !== void 0 ? _a : {};
    };
    ChartImp.prototype.convertFromPixel = function (coordinates, finder) {
      let _a;
      const _b = finder.paneId;
      const paneId = _b === void 0 ? PaneIdConstants.CANDLE : _b;
      const _c = finder.absolute;
      const absolute = _c === void 0 ? false : _c;
      let points = [];
      if (paneId !== PaneIdConstants.X_AXIS) {
        const pane = this.getDrawPaneById(paneId);
        if (pane !== null) {
          const timeScaleStore_2 = this._chartStore.getTimeScaleStore();
          const bounding_2 = pane.getBounding();
          const cs = [].concat(coordinates);
          const xAxis_2 = this._xAxisPane.getAxisComponent();
          const yAxis_2 = pane.getAxisComponent();
          points = cs.map(function (coordinate) {
            let _a;
            let _b;
            const point = {};
            if (isNumber(coordinate.x)) {
              const dataIndex =
                (_a = xAxis_2 === null || xAxis_2 === void 0 ? void 0 : xAxis_2.convertFromPixel(coordinate.x)) !==
                  null && _a !== void 0
                  ? _a
                  : -1;
              point.dataIndex = dataIndex;
              point.timestamp =
                (_b = timeScaleStore_2.dataIndexToTimestamp(dataIndex)) !== null && _b !== void 0 ? _b : undefined;
            }
            if (isNumber(coordinate.y)) {
              const y = absolute ? coordinate.y - bounding_2.top : coordinate.y;
              point.value = yAxis_2.convertFromPixel(y);
            }
            return point;
          });
        }
      }
      return isArray(coordinates) ? points : (_a = points[0]) !== null && _a !== void 0 ? _a : {};
    };
    ChartImp.prototype.executeAction = function (type, data) {
      let _a;
      switch (type) {
        case exports.ActionType.OnCrosshairChange: {
          const crosshair = { ...data };
          crosshair.paneId = (_a = crosshair.paneId) !== null && _a !== void 0 ? _a : PaneIdConstants.CANDLE;
          this._chartStore.getTooltipStore().setCrosshair(crosshair);
          break;
        }
      }
    };
    ChartImp.prototype.subscribeAction = function (type, callback) {
      this._chartStore.getActionStore().subscribe(type, callback);
    };
    ChartImp.prototype.unsubscribeAction = function (type, callback) {
      this._chartStore.getActionStore().unsubscribe(type, callback);
    };
    ChartImp.prototype.getConvertPictureUrl = function (includeOverlay, type, backgroundColor) {
      const _this = this;
      const width = this._chartContainer.clientWidth;
      const height = this._chartContainer.clientHeight;
      const canvas = createDom('canvas', {
        width: ''.concat(width, 'px'),
        height: ''.concat(height, 'px'),
        boxSizing: 'border-box'
      });
      const ctx = canvas.getContext('2d');
      const pixelRatio = getPixelRatio(canvas);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
      ctx.fillStyle = backgroundColor !== null && backgroundColor !== void 0 ? backgroundColor : '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      const overlayFlag = includeOverlay !== null && includeOverlay !== void 0 ? includeOverlay : false;
      this._drawPanes.forEach(function (pane) {
        const separatorPane = _this._separatorPanes.get(pane);
        if (isValid(separatorPane)) {
          const separatorBounding = separatorPane.getBounding();
          ctx.drawImage(
            separatorPane.getImage(overlayFlag),
            separatorBounding.left,
            separatorBounding.top,
            separatorBounding.width,
            separatorBounding.height
          );
        }
        const bounding = pane.getBounding();
        ctx.drawImage(pane.getImage(overlayFlag), 0, bounding.top, width, bounding.height);
      });
      return canvas.toDataURL('image/'.concat(type !== null && type !== void 0 ? type : 'jpeg'));
    };
    ChartImp.prototype.resize = function () {
      this.adjustPaneViewport(true, true, true, true, true);
    };
    ChartImp.prototype.destroy = function () {
      this._chartEvent.destroy();
      this._drawPanes.forEach(function (pane) {
        pane.destroy();
      });
      this._drawPanes = [];
      this._separatorPanes.forEach(function (pane) {
        pane.destroy();
      });
      this._separatorPanes.clear();
      this._container.removeChild(this._chartContainer);
    };
    return ChartImp;
  })();

  /**
 *       ___           ___                   ___           ___           ___           ___           ___           ___           ___
 *      /\__\         /\__\      ___        /\__\         /\  \         /\  \         /\__\         /\  \         /\  \         /\  \
 *     /:/  /        /:/  /     /\  \      /::|  |       /::\  \       /::\  \       /:/  /        /::\  \       /::\  \        \:\  \
 *    /:/__/        /:/  /      \:\  \    /:|:|  |      /:/\:\  \     /:/\:\  \     /:/__/        /:/\:\  \     /:/\:\  \        \:\  \
 *   /::\__\____   /:/  /       /::\__\  /:/|:|  |__   /::\~\:\  \   /:/  \:\  \   /::\  \ ___   /::\~\:\  \   /::\~\:\  \       /::\  \
 *  /:/\:::::\__\ /:/__/     __/:/\/__/ /:/ |:| /\__\ /:/\:\ \:\__\ /:/__/ \:\__\ /:/\:\  /\__\ /:/\:\ \:\__\ /:/\:\ \:\__\     /:/\:\__\
 *  \/_|:|~~|~    \:\  \    /\/:/  /    \/__|:|/:/  / \:\~\:\ \/__/ \:\  \  \/__/ \/__\:\/:/  / \/__\:\/:/  / \/_|::\/:/  /    /:/  \/__/
 *     |:|  |      \:\  \   \::/__/         |:/:/  /   \:\ \:\__\    \:\  \            \::/  /       \::/  /     |:|::/  /    /:/  /
 *     |:|  |       \:\  \   \:\__\         |::/  /     \:\ \/__/     \:\  \           /:/  /        /:/  /      |:|\/__/     \/__/
 *     |:|  |        \:\__\   \/__/         /:/  /       \:\__\        \:\__\         /:/  /        /:/  /       |:|  |
 *      \|__|         \/__/                 \/__/         \/__/         \/__/         \/__/         \/__/         \|__|
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at

 * http://www.apache.org/licenses/LICENSE-2.0

 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
  const instances = new Map();
  let chartBaseId = 1;
  /**
   * Chart version
   * @return {string}
   */
  function version() {
    return '9.8.10';
  }
  /**
   * Init chart instance
   * @param ds
   * @param options
   * @returns {Chart}
   */
  function init(ds, options) {
    logTag();
    let dom;
    if (isString(ds)) {
      dom = document.getElementById(ds);
    } else {
      dom = ds;
    }
    if (dom === null) {
      logError(
        '',
        '',
        'The chart cannot be initialized correctly. Please check the parameters. The chart container cannot be null and child elements need to be added!!!'
      );
      return null;
    }
    let chart = instances.get(dom.id);
    if (isValid(chart)) {
      logWarn('', '', 'The chart has been initialized on the dom！！！');
      return chart;
    }
    const id = 'k_line_chart_'.concat(chartBaseId++);
    chart = new ChartImp(dom, options);
    chart.id = id;
    dom.setAttribute('k-line-chart-id', id);
    instances.set(id, chart);
    return chart;
  }
  /**
   * Destroy chart instance
   * @param dcs
   */
  function dispose(dcs) {
    let _a;
    let _b;
    let id;
    if (dcs instanceof ChartImp) {
      id = dcs.id;
    } else {
      let dom = void 0;
      if (isString(dcs)) {
        dom = document.getElementById(dcs);
      } else {
        dom = dcs;
      }
      id =
        (_a = dom === null || dom === void 0 ? void 0 : dom.getAttribute('k-line-chart-id')) !== null && _a !== void 0
          ? _a
          : null;
    }
    if (id !== null) {
      (_b = instances.get(id)) === null || _b === void 0 ? void 0 : _b.destroy();
      instances.delete(id);
    }
  }
  const utils = {
    clone,
    merge,
    isString,
    isNumber,
    isValid,
    isObject,
    isArray,
    isFunction,
    isBoolean,
    formatValue,
    formatPrecision,
    formatBigNumber,
    formatDate,
    formatThousands,
    formatFoldDecimal,
    calcTextWidth,
    getLinearSlopeIntercept,
    getLinearYFromSlopeIntercept,
    getLinearYFromCoordinates,
    checkCoordinateOnArc,
    checkCoordinateOnCircle,
    checkCoordinateOnLine,
    checkCoordinateOnPolygon,
    checkCoordinateOnRect,
    checkCoordinateOnText,
    drawArc,
    drawCircle,
    drawLine,
    drawPolygon,
    drawRect,
    drawText,
    drawRectText
  };

  exports.dispose = dispose;
  exports.getFigureClass = getFigureClass;
  exports.getOverlayClass = getOverlayClass;
  exports.getSupportedFigures = getSupportedFigures;
  exports.getSupportedIndicators = getSupportedIndicators;
  exports.getSupportedLocales = getSupportedLocales;
  exports.getSupportedOverlays = getSupportedOverlays;
  exports.init = init;
  exports.registerFigure = registerFigure;
  exports.registerIndicator = registerIndicator;
  exports.registerLocale = registerLocale;
  exports.registerOverlay = registerOverlay;
  exports.registerStyles = registerStyles;
  exports.registerXAxis = registerXAxis;
  exports.registerYAxis = registerYAxis;
  exports.utils = utils;
  exports.version = version;
});
// # sourceMappingURL=klinecharts.js.map
