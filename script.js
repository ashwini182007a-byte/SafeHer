
function showSOS() {
    const answer = confirm(
        "This is a demonstration SOS button. " +
        "No alert or location has been sent. " +
        "Do you want to call emergency number 112?"
    );

    if (answer) {
        window.location.href = "tel:112";
    }
}

// Start Fake Call Simulation
function startFakeCall() {
    const screen = document.getElementById("fakeCallScreen");

    if (screen) {
        screen.hidden = false;
        screen.scrollIntoView({ behavior: "smooth", block: "center" });
    }
}

// End Fake Call Simulation
function endFakeCall() {
    const screen = document.getElementById("fakeCallScreen");

    if (screen) {
        screen.hidden = true;
    }
}

// Share I'm Safe Status
function shareSafeStatus() {
    const message = "I'm safe and doing well. Just sharing an update with you. 💜";

    if (navigator.share) {
        navigator.share({
            title: "SafeHer - I'm Safe",
            text: message
        }).catch(function(error) {
            if (error.name !== "AbortError") {
                alert("Unable to open sharing options.");
            }
        });
    } else {
        navigator.clipboard.writeText(message)
            .then(function() {
                alert("I'm Safe message copied successfully!");
            })
            .catch(function() {
                alert("Unable to copy message.");
            });
    }
}

function toggleMenu() {
    document.getElementById("nav")
        .classList.toggle("show");
}

function getLocation() {
    const result = document.getElementById("locationResult");

    if (navigator.geolocation) {
        result.innerHTML = "Getting your location...";

        navigator.geolocation.getCurrentPosition(
            function(position) {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const mapLink =
                    "https://www.google.com/maps?q=" +
                    latitude + "," + longitude;

                result.innerHTML =
                    "Location found!<br>" +
                    "Latitude: " + latitude + "<br>" +
                    "Longitude: " + longitude + "<br>" +
                    '<a href="' + mapLink +
                    '" target="_blank">View on Google Maps</a>';
            },
            function() {
                result.innerHTML =
                    "Location permission denied or unavailable.";
            }
        );
    } else {
        result.innerHTML =
            "Geolocation is not supported by this browser.";
    }
}
function addContact() {
    const name = document.getElementById("contactName").value.trim();
    const number = document.getElementById("contactNumber").value.trim();

    if (name === "" || number === "") {
        alert("Please enter name and phone number.");
        return;
    }

    let contacts = JSON.parse(
        localStorage.getItem("safeHerContacts") || "[]"
    );

    contacts.push({
        name: name,
        number: number
    });

    localStorage.setItem(
        "safeHerContacts",
        JSON.stringify(contacts)
    );

    displayContacts();

    document.getElementById("contactName").value = "";
    document.getElementById("contactNumber").value = "";

    alert("Contact saved successfully!");
}
function displayContacts() {
    const contacts = JSON.parse(
        localStorage.getItem("safeHerContacts") || "[]"
    );

    const list = document.getElementById("contactList");
    list.innerHTML = "";

    contacts.forEach(function(contact, index) {
        const item = document.createElement("p");

        item.textContent =
            contact.name + " - " + contact.number + " ";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            deleteContact(index);
        };

        item.appendChild(deleteButton);
        list.appendChild(item);
    });
}

function deleteContact(index) {
    let contacts = JSON.parse(
        localStorage.getItem("safeHerContacts") || "[]"
    );

    contacts.splice(index, 1);

    localStorage.setItem(
        "safeHerContacts",
        JSON.stringify(contacts)
    );

    displayContacts();
}
function prepareSOSAlert() {
    const preview = document.getElementById("alertPreview");

    if (!navigator.geolocation) {
        preview.textContent = "Location is not supported.";
        return;
    }

    preview.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(
        function(position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const mapLink =
                "https://www.google.com/maps?q=" +
                latitude + "," + longitude;

            const message =
                "SOS! I need help. Please contact me. " +
                "My current location: " + mapLink;

            preview.textContent = message;
        },
        function() {
            preview.textContent =
                "Unable to get location. Please check permission.";
        }
    );
}
function copySOSMessage() {
    const message =
        document.getElementById("alertPreview").textContent;

    if (message === "" || message === "Getting your location...") {
        alert("Please prepare the SOS alert first.");
        return;
    }

    navigator.clipboard.writeText(message)
        .then(function() {
            alert("SOS message copied successfully!");
        })
        .catch(function() {
            alert("Unable to copy message.");
        });
}

function shareSOSMessage() {
    const message =
        document.getElementById("alertPreview").textContent;

    if (!message || message === "Getting your location...") {
        alert("Please prepare the SOS alert first.");
        return;
    }

    if (navigator.share) {
        navigator.share({
            title: "SafeHer SOS Alert",
            text: message
        }).catch(function(error) {
            if (error.name !== "AbortError") {
                alert("Unable to open sharing options.");
            }
        });
    } else {
        copySOSMessage();
    }
}

function toggleMenu() {
    const nav = document.getElementById("nav");
    nav.classList.toggle("active");
}
document.querySelectorAll("#nav a").forEach(function(link) {
    link.addEventListener("click", function() {
        document.getElementById("nav").classList.remove("active");
    });
});
document.querySelectorAll("#nav a").length

// Register SafeHer Offline Service Worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./sw.js")
            .then(function() {
                console.log("SafeHer offline mode is ready!");
            })
            .catch(function(error) {
                console.error("Offline setup failed:", error);
            });
    });
}
// SafeHer Online / Offline Status
function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");

    if (!status) return;

    if (navigator.onLine) {
        status.textContent = "🟢 Network connection detected";
        status.style.color = "#26834a";
    } else {
        status.textContent = "🔴 Offline Mode - SafeHer is available";
        status.style.color = "#c2185b";
    }
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

updateConnectionStatus();

// SafeHer Offline SOS Storage

function showSavedSOS() {
    const savedPreview = document.getElementById("savedSOSPreview");
    const savedMessage = localStorage.getItem("safeherSavedSOS");

    if (savedPreview) {
        savedPreview.textContent = savedMessage ||
            "No SOS message saved on this device.";
    }
}

// Save SOS message on this device
function saveSOSOffline() {
    const message = document.getElementById("alertPreview").textContent.trim();

    if (
        !message ||
        message === "Getting your location..." ||
        message.startsWith("Unable to get location") ||
        message === "Location is not supported."
    ) {
        alert("Please prepare a valid SOS message first.");
        return;
    }

    localStorage.setItem("safeherSavedSOS", message);

    showSavedSOS();
    alert("SOS message saved successfully for offline access!");
}

// Delete saved SOS message
function clearSavedSOS() {
    localStorage.removeItem("safeherSavedSOS");

    showSavedSOS();
    alert("Saved SOS message deleted.");
}

// Display saved message when SafeHer opens
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showSavedSOS);
} else {
    showSavedSOS();
}
