let imageInput = document.getElementById("imageInput");
let preview = document.getElementById("preview");

imageInput.onchange = function () {
    let file = imageInput.files[0];
    preview.src = URL.createObjectURL(file);
};

function submitData() {
    let name = document.getElementById("name").value;
    let course = document.getElementById("course").value;

    alert("Name: " + name + "\nCourse: " + course);
}