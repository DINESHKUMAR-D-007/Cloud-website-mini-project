(function () {
    "use strict";

    const storageKey = "cloudwayRegistrations";

    function readRegistrations() {
        const saved = localStorage.getItem(storageKey);
        const registrations = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(registrations)) {
            throw new Error("Saved registrations are not in the expected format.");
        }

        return registrations;
    }

    function saveRegistrations(registrations) {
        localStorage.setItem(storageKey, JSON.stringify(registrations));
    }

    const registrationForm = document.getElementById("registration-form");
    if (registrationForm) {
        registrationForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const formMessage = document.getElementById("form-message");
            const formData = new FormData(registrationForm);
            const name = formData.get("name");
            const email = formData.get("email");
            const phone = formData.get("phone");

            if (typeof name !== "string" || typeof email !== "string" || typeof phone !== "string") {
                formMessage.textContent = "Please enter your name, email address, and phone number.";
                return;
            }

            const registration = {
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(), 
                checked: false
            };

            try {
                const registrations = readRegistrations();
                registrations.push(registration);
                saveRegistrations(registrations);
                window.location.href = "form.html";
            } catch (error) {
                formMessage.textContent = "Could not save your registration: " + error.message;
            }
        });
    }

    const registrationsBody = document.getElementById("registrations-body");
    if (!registrationsBody) {
        return;
    }

    const registrationStatus = document.getElementById("registration-status");

    function addCell(row, value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    }

    function renderRegistrations() {
        const registrations = readRegistrations();
        registrationsBody.replaceChildren();

        if (registrations.length === 0) {
            const row = document.createElement("tr");
            const emptyCell = document.createElement("td");
            emptyCell.colSpan = 5;
            emptyCell.textContent = "No registrations yet. Use the Form 1 button to register.";
            row.appendChild(emptyCell);
            registrationsBody.appendChild(row);
            return;
        }

        registrations.forEach(function (registration, index) {
            const row = document.createElement("tr");
            addCell(row, String(index + 1));
            addCell(row, registration.name);
            addCell(row, registration.email);
            addCell(row, registration.phone);
            const checkboxCell = document.createElement("td");
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = Boolean(registration.checked);
            checkbox.setAttribute("aria-label", "Mark " + registration.name + " as checked");
            checkbox.addEventListener("change", function () {
                try {
                    const latestRegistrations = readRegistrations();
                    const savedRegistration = latestRegistrations.find(function (item) {
                        return item.id === registration.id;
                    });

                    if (!savedRegistration) {
                        throw new Error("This registration could not be found.");
                    }

                    savedRegistration.checked = checkbox.checked;
                    saveRegistrations(latestRegistrations);
                    registrationStatus.textContent = "Registration check saved.";
                } catch (error) {
                    checkbox.checked = !checkbox.checked;
                    registrationStatus.textContent = "Could not save checkbox: " + error.message;
                }
            });
            checkboxCell.appendChild(checkbox);
            row.appendChild(checkboxCell);
            registrationsBody.appendChild(row);
        });
    }

    try {
        renderRegistrations();
    } catch (error) {
        registrationStatus.textContent = "Could not load registrations: " + error.message;
    }
})();
