// Each item in memory looks like: { name, address, value, isPointer }
let memory = [];

// shortcut for finding an element by its id
const $ = (id) => document.getElementById(id);

function say(text) {
  $("message").textContent = text;
}

// fake addresses: 0x100, 0x104, 0x108 ...
function nextAddress() {
  return "0x" + (256 + memory.length * 4).toString(16).toUpperCase();
}

function find(name) {
  return memory.find((item) => item.name === name);
}

// returns true if the name can be used
function nameIsOk(name) {
  if (!/^[A-Za-z_]\w*$/.test(name)) {
    say("Names start with a letter or _ and have no spaces.");
    return false;
  }
  if (find(name)) {
    say(name + " already exists. Pick another name.");
    return false;
  }
  return true;
}

// redraw the screen from the memory list
function draw(highlightName) {
  $("variables").innerHTML = "";
  $("pointers").innerHTML = "";
  $("ptrTarget").innerHTML = "";
  $("usePtr").innerHTML = "";

  memory.forEach((item) => {
    const box = document.createElement("div");
    box.className = "box";
    if (item.isPointer) box.classList.add("pointer");
    if (item.name === highlightName) box.classList.add("highlight");

    let extra = "";
    if (item.isPointer) {
      const target = memory.find((other) => other.address === item.value);
      extra = "<div>→ " + target.name + "</div>";
    }

    box.innerHTML =
      "<div class='address'>" + item.address + "</div>" +
      "<div class='value'>" + item.value + "</div>" +
      "<strong>" + item.name + "</strong>" + extra;
    box.id = "box-" + item.name;
    $(item.isPointer ? "pointers" : "variables").appendChild(box);

    // fill the dropdown menus
    const list = item.isPointer ? $("usePtr") : $("ptrTarget");
    list.add(new Option(item.name));
  });

  drawArrows();
}

// draw a curve from each pointer up to the variable it points to
function drawArrows() {
  $("lines").innerHTML = "";

  memory.filter((item) => item.isPointer).forEach((pointer) => {
    const target = memory.find((other) => other.address === pointer.value);
    const from = $("box-" + pointer.name);
    const to = $("box-" + target.name);

    const x1 = from.offsetLeft + from.offsetWidth / 2;
    const y1 = from.offsetTop;
    const x2 = to.offsetLeft + to.offsetWidth / 2;
    const y2 = to.offsetTop + to.offsetHeight;

    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", `M${x1} ${y1} C${x1} ${y1 - 50}, ${x2} ${y2 + 50}, ${x2} ${y2}`);
    line.setAttribute("marker-end", "url(#tip)");
    $("lines").appendChild(line);
  });
}

// boxes move when the window changes size, so redraw the arrows
window.addEventListener("resize", drawArrows);

$("makeVar").onclick = () => {
  const name = $("varName").value.trim();
  const value = $("varValue").value;
  if (!nameIsOk(name)) return;
  if (value === "") return say("Type a value first.");

  memory.push({ name, address: nextAddress(), value: Number(value), isPointer: false });
  draw(name);
  say(name + " is a box in memory holding " + Number(value) + ". Now try pointing to it.");
};

$("makePtr").onclick = () => {
  const name = $("ptrName").value.trim();
  const target = find($("ptrTarget").value);
  if (!target) return say("Make a variable first.");
  if (!nameIsOk(name)) return;

  memory.push({ name, address: nextAddress(), value: target.address, isPointer: true });
  draw(name);
  say(name + " stores the ADDRESS of " + target.name + " (" + target.address + "), not its value.");
};

$("writePtr").onclick = () => {
  const pointer = find($("usePtr").value);
  const value = $("newValue").value;
  if (!pointer) return say("Make a pointer first.");
  if (value === "") return say("Type a new value first.");

  const target = memory.find((item) => item.address === pointer.value);
  target.value = Number(value);
  draw(target.name);
  say("Following " + pointer.name + " led to " + target.name + ", which is now " + target.value + ".");
};

$("reset").onclick = () => {
  memory = [];
  draw();
  say("Start by creating a variable.");
};

draw();
say("Start by creating a variable.");
