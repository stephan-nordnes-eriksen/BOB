// Expected strings were captured from the last CoffeeScript build (0.1.1), quirks included.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const BOB = require("..");

const cases = [
  ["tag", () => new BOB("div").toString(), "<div></div>"],
  ["s", () => new BOB("div").s(), "<div></div>"],
  ["class", () => new BOB("div").class("some_class").s(), "<div class=\"some_class\"></div>"],
  ["id", () => new BOB("div").id("some_id").s(), "<div id=\"some_id\"></div>"],
  ["selector class", () => new BOB("div.some_class").s(), "<div class=\"some_class\"></div>"],
  ["selector id", () => new BOB("div#some_id").s(), "<div id=\"some_id\"></div>"],
  ["style", () => new BOB("div").style("min-height: 10px;").s(), "<div style=\"min-height: 10px;\"></div>"],
  ["content", () => new BOB("h1").content("BOB is awesome! <3").s(), "<h1>BOB is awesome! <3</h1>"],
  ["attributes", () => new BOB("div", {"data-BOB-is-cool": "Yes it is", "data-very-cool": "indeed"}).s(), "<div data-BOB-is-cool=\"Yes it is\" data-very-cool=\"indeed\"></div>"],
  ["append", () => new BOB("div").append("span").s(), "<div></div><span></span>"],
  ["prepend", () => new BOB("div").prepend("span").s(), "<span></span><div></div>"],
  ["insert", () => new BOB("div").insert("span").s(), "<div><span></span></div>"],
  ["append id", () => new BOB("div").append("span").id("some_id").s(), "<div></div><span id=\"some_id\"></span>"],
  ["append up id", () => new BOB("div").append("span").up().id("some_id").s(), "<div id=\"some_id\"></div><span></span>"],
  ["do content", () => new BOB("ul").do([1,2,3]).insert("li").content(BOB.data).s(), "<ul><li>1</li><li>2</li><li>3</li></ul>"],
  ["do options id", () => new BOB("ul").do([1,2,3]).insert("li", {"data-property": BOB.data}).id(BOB.data).s(), "<ul><li data-property=\"1\" id=\"1\"></li><li data-property=\"2\" id=\"2\"></li><li data-property=\"3\" id=\"3\"></li></ul>"],
  ["do up id", () => new BOB("ul").do([1,2,3]).insert("li").up().id(BOB.data).s(), "<ul><li></li><li></li><li></li></ul>"],
  ["do function", () => new BOB("ul").do([1,2,3]).insert("li").content(function(){return BOB.data() + 2}).s(), "<ul><li>3</li><li>4</li><li>5</li></ul>"],
  ["shorthand", () => new BOB("div").i("img", {"src":"some.png"}).u().d([1,2,3]).i("p.number").co(BOB.d).s(), "<div><img src=\"some.png\" /><p class=\"number\">1</p><p class=\"number\">2</p><p class=\"number\">3</p></div>"],
  ["pretty", () => new BOB("article").a("lol").i("photo").co("test").a("test2").i("price").co("200euro").pp(), "<article>\n</article>\n<lol>\n\t<photo>\n\t\ttest\n\t</photo>\n\t<test2>\n\t\t<price>\n\t\t\t200euro\n\t\t</price>\n\t</test2>\n</lol>"],
  ["pretty prepend", () => new BOB("div").i("span").co("x").u().p("a").a("b").pp(), "<a>\n</a>\n<b>\n</b>\n\t<div>\n\t\t<span>\n\t\t\tx\n\t\t</span>\n\t</div>"],
  ["team", () => new BOB("ul").do(["Team member1", "team member2", "team member3"]).insert("li.team").content(BOB.data).s(), "<ul><li class=\"team\">Team member1</li><li class=\"team\">team member2</li><li class=\"team\">team member3</li></ul>"],
  ["wrapper", () => new BOB("div#wrapper").insert("div#searchbar").up().insert("footer").do(["team","contact","buy"]).insert("h2").content(BOB.data).s(), "<div id=\"wrapper\"><div id=\"searchbar\"></div><footer><h2>team</h2><h2>contact</h2><h2>buy</h2></footer></div>"],
  ["onclick", () => new BOB("div#wrapper").insert("div#searchbar").up().insert("footer").do(["team","contact","buy"]).insert("h2",{"onclick": function(){return ("alert('" + BOB.data() + "');") }}).content(BOB.data).s(), "<div id=\"wrapper\"><div id=\"searchbar\"></div><footer><h2 onclick=\"alert('team');\">team</h2><h2 onclick=\"alert('contact');\">contact</h2><h2 onclick=\"alert('buy');\">buy</h2></footer></div>"],
  ["onclick prepend", () => new BOB("div#wrapper").insert("div#searchbar").up().insert("footer").do(["team","contact","buy"]).insert("h2",{"onclick": function(){return ("alert('" + BOB.data() + "');") }}).content(BOB.data).up().up().prepend("a",{"href": "http://www.google.com"}).content("google").s(), "<a href=\"http://www.google.com\">google</a><div id=\"wrapper\"><div id=\"searchbar\"></div><footer><h2 onclick=\"alert('team');\">team</h2><h2 onclick=\"alert('contact');\">contact</h2><h2 onclick=\"alert('buy');\">buy</h2></footer></div>"],
  ["void with content", () => new BOB("br").co("x").s(), "<br>x</br>"],
  ["option overridden", () => new BOB("div", {id: "a", class: "b", style: "c", x: "y"}).id("i").cl("k").st("s").s(), "<div x=\"y\" class=\"k\" id=\"i\" style=\"s\"></div>"],
  ["option kept", () => new BOB("div", {id: "a", class: "b", style: "c"}).s(), "<div id=\"a\" class=\"b\" style=\"c\"></div>"],
  ["multi append", () => new BOB("a").a("b").a("c").up().p("d").p("e").s(), "<e></e><d></d><a></a><b></b><c></c>"],
  ["do append", () => new BOB("ul").do([1,2]).append("li").content(BOB.data).s(), "<ul></ul><li>1</li><li>2</li>"],
  ["do prepend", () => new BOB("ul").do([1,2]).prepend("li").cl(BOB.data).s(), "<li class=\"2\"></li><li class=\"1\"></li><ul></ul>"],
  ["do insert insert", () => new BOB("ul").do(["a","b"]).i("li").st(BOB.d).i("span").co(BOB.d).s(), "<ul><li style=\"a\"><span>a</span></li><li style=\"b\"><span>b</span></li></ul>"],
  ["do pp", () => new BOB("ul").do([1,2]).i("li").co(BOB.d).pp(), "<ul>\n\t<li>\n\t\t1\n\t</li>\n\t<li>\n\t\t2\n\t</li>\n</ul>"],
  ["do do empty", () => new BOB("ul").do([1]).do([2]).i("li").co(BOB.d).s(), "<ul><li>1</li></ul>"],
  ["insert BOB instance", () => new BOB("div").i(new BOB("em")).s(), "<em></em>"],
];

for (const [name, build, expected] of cases) {
  test(name, () => assert.equal(build(), expected));
}

test("standalone build defines a global BOB", () => {
  const context = { console };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../dist/BOB.standalone.min.js"), "utf8"), context);
  assert.equal(new context.BOB("ul").do([1, 2]).i("li").co(context.BOB.d).s(), "<ul><li>1</li><li>2</li></ul>");
});

// A selector with a space logs an error and leaves the instance unset, as in 0.1.1.
const invalidCases = [
  ["invalid selector content", () => new BOB("div foo").co("x").s(), "<undefined>x</undefined>"],
  ["invalid selector insert", () => new BOB("div").i("p a").co("x").s(), "<undefined>x</undefined>"],
  ["invalid selector", () => new BOB("div foo").s(), "<undefined></undefined>"],
];

for (const [name, build, expected] of invalidCases) {
  test(name, (t) => {
    t.mock.method(console, "error", () => {});
    assert.equal(build(), expected);
  });
}

// 0.1.1 threw "i is not defined" here.
test("nested do", () => {
  assert.equal(
    new BOB("div").do(["a", "b"]).i("p").do([1, 2]).i("span").co(BOB.d).s(),
    "<div><p><span>1</span><span>2</span></p><p><span>1</span><span>2</span></p></div>",
  );
});

test("attribute values are escaped", () => {
  assert.equal(
    new BOB("ul").do(['x" onmouseover="alert(1)']).i("li", {title: BOB.data}).s(),
    '<ul><li title="x&quot; onmouseover=&quot;alert(1)"></li></ul>',
  );
  assert.equal(
    new BOB("a", {href: "?a=1&b=2"}).class('c"<>').id("i\"").style('x:"y"').s(),
    '<a href="?a=1&amp;b=2" class="c&quot;&lt;&gt;" id="i&quot;" style="x:&quot;y&quot;"></a>',
  );
});

test("text content is not escaped", () => {
  assert.equal(new BOB("h1").content("BOB is awesome! <3").s(), "<h1>BOB is awesome! <3</h1>");
});
