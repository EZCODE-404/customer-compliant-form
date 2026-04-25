// ============================================================
// CUSTOMER COMPLAINT FORM — VALIDATION SCRIPT
// ============================================================
// This script does three main things:
//   1. Checks whether each form field has a valid value
//   2. Colors fields green (valid) or red (invalid) on change
//   3. Runs all checks when the user clicks Submit
// ============================================================


// ------------------------------------------------------------
// STEP 1: HELPER — check a single email address
// ------------------------------------------------------------
// A "regular expression" (regex) is a pattern we use to test
// whether a string looks a certain way.
// This one checks that the email has: something @ something . something
function isValidEmail(email) {
  let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email); // .test() returns true or false
}

// ------------------------------------------------------------
// STEP 2: HELPER — check the order number
// ------------------------------------------------------------
// Must be exactly 10 digits and start with "2024".
// ^      = start of string
// 2024   = literally "2024"
// \d{6}  = exactly 6 more digits (so 4 + 6 = 10 total)
// $      = end of string
function isValidOrderNo(orderNo) {
  let pattern = /^2024\d{6}$/;
  return pattern.test(orderNo);
}

// ------------------------------------------------------------
// STEP 3: HELPER — check the product code
// ------------------------------------------------------------
// Must follow the pattern: XX##-X###-XX#
//   X = any letter (upper or lower)    → [a-zA-Z]
//   # = any digit                      → \d
// So broken down:
//   [a-zA-Z]{2}  = two letters
//   \d{2}        = two digits
//   -            = a literal dash
//   [a-zA-Z]     = one letter
//   \d{3}        = three digits
//   -            = a literal dash
//   [a-zA-Z]{2}  = two letters
//   \d           = one digit
function isValidProductCode(code) {
  let pattern = /^[a-zA-Z]{2}\d{2}-[a-zA-Z]\d{3}-[a-zA-Z]{2}\d$/;
  return pattern.test(code);
}

// ------------------------------------------------------------
// STEP 4: HELPER — check quantity
// ------------------------------------------------------------
// Must be a whole number (integer) greater than zero.
// Number() converts the string value to a number.
// Number.isInteger() checks it has no decimal point.
function isValidQuantity(value) {
  let num = Number(value);
  return value !== "" && Number.isInteger(num) && num > 0;
}


// ------------------------------------------------------------
// STEP 5: THE MAIN VALIDATION FUNCTION
// ------------------------------------------------------------
// This function reads every field in the form and returns an
// object like:
//   { "full-name": true, "email": false, ... }
// true  = field is correctly filled in
// false = field has a problem
function validateForm() {

  // --- Read values from the form fields ---

  // .trim() removes any accidental spaces at the start/end
  let fullName = document.getElementById("full-name").value.trim();
  let email = document.getElementById("email").value.trim();
  let orderNo = document.getElementById("order-no").value.trim();
  let productCode = document.getElementById("product-code").value.trim();
  let quantity = document.getElementById("quantity").value;

  // querySelectorAll returns a list of ALL checked complaint checkboxes
  let checkedComplaints = document.querySelectorAll('#complaints-group input[name="complaint"]:checked');
  // Check specifically whether the "Other" complaint checkbox is ticked
  let otherComplaintChecked = document.getElementById("other-complaint").checked;
  let complaintDescription = document.getElementById("complaint-description").value.trim();

  // querySelector returns the ONE selected radio button (or null if none)
  let selectedSolution = document.querySelector('#solutions-group input[name="solutions"]:checked');
  let otherSolutionSelected = document.getElementById("other-solution").checked;
  let solutionDescription = document.getElementById("solution-description").value.trim();

  // --- Build and return the results object ---
  return {
    // Not empty
    "full-name": fullName.length > 0,

    // Passes the email pattern test
    "email": isValidEmail(email),

    // Passes the order number pattern test
    "order-no": isValidOrderNo(orderNo),

    // Passes the product code pattern test
    "product-code": isValidProductCode(productCode),

    // Is a positive whole number
    "quantity": isValidQuantity(quantity),

    // At least one checkbox is checked (.length > 0 means the list is not empty)
    "complaints-group": checkedComplaints.length > 0,

    // Only required if "Other" complaint is checked; otherwise always true
    // The X ? Y : Z syntax means: "if X is true, use Y, otherwise use Z"
    "complaint-description": otherComplaintChecked ? complaintDescription.length >= 20 : true,

    // A radio button must be selected (selectedSolution is null if none chosen)
    "solutions-group": selectedSolution !== null,

    // Only required if "Other" solution is selected; otherwise always true
    "solution-description": otherSolutionSelected ? solutionDescription.length >= 20 : true,
  };
}


// ------------------------------------------------------------
// STEP 6: isValid — checks if the WHOLE form is valid
// ------------------------------------------------------------
// Takes the object from validateForm() and returns true only
// if every single value in it is true.
// Object.values() gets all the true/false values as an array.
// .every(Boolean) checks that every one of them is true.
function isValid(validationObj) {
  return Object.values(validationObj).every(Boolean);
}


// ------------------------------------------------------------
// STEP 7: HELPER — color a field green or red
// ------------------------------------------------------------
// We pass in the element and whether it's valid (true/false).
function setFieldColor(element, valid) {
  element.style.borderColor = valid ? "green" : "red";
}


// ------------------------------------------------------------
// STEP 8: CHANGE LISTENERS — color fields as the user types
// ------------------------------------------------------------
// We attach a "change" event to each field so that whenever
// the user changes a value, it immediately gets colored.
function attachChangeListeners() {

  // -- Simple text/number fields --
  // For each of these IDs, listen for changes and color the field.
  let simpleFieldIds = [
    "full-name",
    "email",
    "order-no",
    "product-code",
    "quantity",
    "complaint-description",
    "solution-description"
  ];

  simpleFieldIds.forEach(function(id) {
    let el = document.getElementById(id);
    el.addEventListener("change", function() {
      // Re-run the whole validation to get fresh true/false values
      let results = validateForm();
      // Color just this field based on its result
      setFieldColor(el, results[id]);
    });
  });

  // -- Complaint checkboxes --
  // We color the whole <fieldset> (not each checkbox individually).
  let complaintCheckboxes = document.querySelectorAll('#complaints-group input[name="complaint"]');
  complaintCheckboxes.forEach(function(checkbox) {
    checkbox.addEventListener("change", function() {
      let results = validateForm();
      setFieldColor(document.getElementById("complaints-group"), results["complaints-group"]);

      // If the user ticked/unticked "Other", also re-check the description field
      setFieldColor(document.getElementById("complaint-description"), results["complaint-description"]);
    });
  });

  // -- Solution radio buttons --
  // Same idea: color the parent <fieldset>.
  let solutionRadios = document.querySelectorAll('#solutions-group input[name="solutions"]');
  solutionRadios.forEach(function(radio) {
    radio.addEventListener("change", function() {
      let results = validateForm();
      setFieldColor(document.getElementById("solutions-group"), results["solutions-group"]);

      // If the user picked/unpicked "Other", also re-check the description field
      setFieldColor(document.getElementById("solution-description"), results["solution-description"]);
    });
  });
}

// Run the function above so all listeners are active right away
attachChangeListeners();


// ------------------------------------------------------------
// STEP 9: SUBMIT HANDLER — validate everything on submit
// ------------------------------------------------------------
let form = document.getElementById("form");

form.addEventListener("submit", function(e) {
  // Prevent the page from reloading (the browser's default form behaviour)
  e.preventDefault();

  // Run validation and check if the whole form passes
  let results = validateForm();
  let formIsValid = isValid(results);

  // This object maps each validation key to the element that gets colored.
  // Checkboxes and radios point to their parent <fieldset>.
  let fieldElements = {
    "full-name":              document.getElementById("full-name"),
    "email":                  document.getElementById("email"),
    "order-no":               document.getElementById("order-no"),
    "product-code":           document.getElementById("product-code"),
    "quantity":               document.getElementById("quantity"),
    "complaints-group":       document.getElementById("complaints-group"),
    "complaint-description":  document.getElementById("complaint-description"),
    "solutions-group":        document.getElementById("solutions-group"),
    "solution-description":   document.getElementById("solution-description"),
  };

  // Loop through every field result and color invalid ones red
  // Object.entries() gives us pairs like ["email", false]
  Object.entries(results).forEach(function(entry) {
    let key = entry[0];   // e.g. "email"
    let valid = entry[1]; // e.g. false
    if (!valid) {
      setFieldColor(fieldElements[key], false);
    }
  });

  // Show a success or error message to the user
  let messageBox = document.getElementById("message-box");
  if (formIsValid) {
    messageBox.textContent = "Form submitted successfully!";
    messageBox.style.color = "green";
  } else {
    messageBox.textContent = "Please fix the highlighted fields before submitting.";
    messageBox.style.color = "red";
  }
});