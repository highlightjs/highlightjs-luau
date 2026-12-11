/*
Language: Luau
Description: Luau (lowercase u, /ˈlu.aʊ/) is a fast, small, safe, gradually typed embeddable scripting language derived from Lua.
Author: Andrew Fedorov <dmmdrs@mail.ru>
Contributors: Robloxian Demo <robloxiandemo@gmail.com>
Category: common, scripting
Website: https://luau-lang.org/
*/

export default function (hljs) {
  const INTERPOLATION_OPEN = '\\`\\{';
  const INTERPOLATION_CLOSE = '\\}\\`';
  
  const BUILT_IN =
    // Lua metatags and globals:
    '_G _VERSION __index __newindex __mode __call __metatable __tostring __len ' +
    '__gc __add __sub __mul __div __mod __pow __concat __unm __eq __lt __le assert ' +
    // New in Luau (metatags -> globals)
    '__idiv __iter newproxy rawlen ' +
    // Standard methods and properties:
    'collectgarbage error getfenv getmetatable ipairs loadstring ' +
    'module next pairs pcall print rawequal rawget rawset require select setfenv ' +
    'setmetatable tonumber tostring type unpack xpcall self ' +
    // Library methods and properties (one line per library):
    'coroutine resume yield status wrap create running ' +
    'debug traceback ' +
    'math log max acos huge ldexp pi cos tanh pow deg tan cosh sinh random randomseed frexp ceil floor rad abs sqrt modf asin min mod fmod log10 atan2 exp sin atan ' +
    'os date difftime time clock ' +
    'string sub upper len rep find match char gmatch reverse byte format gsub lower ' +
    'table insert getn foreachi maxn foreach concat sort remove';

  const DOCTAG = { scope: 'doctag', match: /@[A-Za-z_]+/, relevance: 0 };
  const ESCAPE = hljs.BACKSLASH_ESCAPE;

  // ignoreMatch denies the match
  const LEVEL_BEGIN = (m, resp) => { resp.data._level = m[1]; };
  const LEVEL_END = (m, resp) => {
    if (resp.data._level !== m[1]) resp.ignoreMatch();
  };

  const DIRECTIVE = {
    scope: 'meta',
    match: /^--!.*$/,
    relevance: 5
  };
  
  const BLOCK_COMMENT = hljs.COMMENT(/--\[(=*)\[/, /\](=*)\]/, {
    contains: [DOCTAG],
    relevance: 10,
    'on:begin': LEVEL_BEGIN,
    'on:end': LEVEL_END
  });
  const LINE_COMMENT = hljs.COMMENT('--', '$', { contains: [DOCTAG] });
  const COMMENTS = [DIRECTIVE, BLOCK_COMMENT, LINE_COMMENT];

  const KEYWORDS = {
    $pattern: hljs.UNDERSCORE_IDENT_RE,
    keyword:
      'and break do else elseif end for if in local not or repeat return then ' +
      'until while',
    literal: 'true false nil',
    built_in: BUILT_IN,
    "variable.language": ["self"]
  };

  const SINGLE_STRING = {
    scope: 'string', begin: "'", end: "'|$", contains: [ESCAPE]
  };
  const DOUBLE_STRING = {
    scope: 'string', begin: '"', end: '"|$', contains: [ESCAPE]
  };

  const LONG_STRING = {
    scope: 'string',
    begin: /\[(=*)\[/,
    end: /\](=*)\]/,
    'on:begin': LEVEL_BEGIN,
    'on:end': LEVEL_END,
    relevance: 5
  };

  const INTERPOLATION_SUBST = {
    scope: 'subst',
    begin: /\{/,
    end: /\}/,
    keywords: KEYWORDS,
    contains: []
  };
  const INTERPOLATED_STRING = {
    scope: 'string',
    begin: '`',
    end: '`',
    contains: [
      {
        scope: 'string-interpolation',
        begin: INTERPOLATION_OPEN,
        end: INTERPOLATION_CLOSE,
        contains: [ESCAPE, INTERPOLATION_SUBST]
      }
    ]
  }

  const STRINGS = [SINGLE_STRING, DOUBLE_STRING, LONG_STRING, INTERPOLATED_STRING];
  

  return {
    name: 'Luau',
    keywords: KEYWORDS,
    contains: [
      ...COMMENTS,
      {
        className: 'function',
        beginKeywords: 'function',
        end: '\\)',
        contains: [
          hljs.inherit(hljs.TITLE_MODE, {
            begin: '([_a-zA-Z]\\w*\\.)*([_a-zA-Z]\\w*:)?[_a-zA-Z]\\w*'
          }),
          {
            className: 'params',
            begin: '\\(',
            endsWithParent: true,
            contains: COMMENTS
          }
        ]
      },
      hljs.C_NUMBER_MODE,
      ...STRINGS
    ]
  };
}
