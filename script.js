
document.addEventListener("DOMContentLoaded", function () {

    const intro = document.getElementById("introScreen");
    const experience = document.getElementById("experience");

    const startBtn = document.getElementById("startBtn");
    const restartBtn = document.getElementById("restartBtn");

    const createLinkBtn = document.getElementById("createLinkBtn");
    const copyLinkBtn = document.getElementById("copyLinkBtn");

    const creatorControls = document.getElementById("creatorControls");
    const linkStatus = document.getElementById("linkStatus");

    const memoryText = document.getElementById("memoryText");
    const messageText = document.getElementById("messageText");
    const wishText = document.getElementById("wishText");

    const scenes = document.querySelectorAll(".scene");
    const nextButtons = document.querySelectorAll(".next");
    const progressText = document.getElementById("progressText");

    let currentScene = 0;
    let personalLink = "";

    // Check whether this is a personalised recipient link
    function loadPersonalMessage() {

        const params = new URLSearchParams(
            window.location.hash.substring(1)
        );

        const giftData = params.get("gift");

        if (!giftData) {
            return false;
        }

        try {

            const binary = atob(giftData);

            const bytes = Uint8Array.from(
                binary,
                character => character.charCodeAt(0)
            );

            const decoded = new TextDecoder().decode(bytes);

            const gift = JSON.parse(decoded);

            memoryText.value = gift.memory || "";
            messageText.value = gift.message || "";
            wishText.value = gift.wish || "";

            // Make recipient messages read-only
            memoryText.readOnly = true;
            messageText.readOnly = true;
            wishText.readOnly = true;

            // Hide link creation options for the recipient
            creatorControls.classList.add("hidden");

            linkStatus.textContent = "";

            return true;

        } catch (error) {

            console.error("Unable to read personal message:", error);

            linkStatus.textContent =
                "Sorry, this personal link could not be opened.";

            return false;
        }
    }

    const isRecipient = loadPersonalMessage();

    // Show chapter
    function showScene(index) {

        if (index < 0 || index >= scenes.length) {
            return;
        }

        scenes.forEach(function (scene) {
            scene.classList.remove("active");
        });

        currentScene = index;

        scenes[currentScene].classList.add("active");

        progressText.textContent =
            String(currentScene + 1).padStart(2, "0") +
            " / " +
            String(scenes.length).padStart(2, "0");
    }

    // Start experience
    startBtn.addEventListener("click", function () {

        intro.classList.add("hidden");

        experience.classList.remove("hidden");

        showScene(0);

    });

    // Continue through chapters
    nextButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            if (currentScene < scenes.length - 1) {

                showScene(currentScene + 1);

            }

        });

    });

    // Generate personalised link
    createLinkBtn.addEventListener("click", function () {

        const gift = {
            memory: memoryText.value.trim(),
            message: messageText.value.trim(),
            wish: wishText.value.trim()
        };

        if (!gift.memory && !gift.message && !gift.wish) {

            linkStatus.textContent =
                "Please write at least one personal message first.";

            return;
        }

        try {

            const json = JSON.stringify(gift);

            const bytes = new TextEncoder().encode(json);

            let binary = "";

            bytes.forEach(function (byte) {
                binary += String.fromCharCode(byte);
            });

            const encoded = btoa(binary);

            personalLink =
                window.location.href.split("#")[0] +
                "#gift=" +
                encodeURIComponent(encoded);

            copyLinkBtn.classList.remove("hidden");

            linkStatus.textContent =
                "Your personal link is ready! Click COPY MY LINK.";

        } catch (error) {

            console.error("Link creation error:", error);

            linkStatus.textContent =
                "Unable to create your link. Please try again.";

        }

    });

    // Copy personalised link
    copyLinkBtn.addEventListener("click", async function () {

        if (!personalLink) {
            linkStatus.textContent =
                "Please create your personal link first.";
            return;
        }

        try {

            await navigator.clipboard.writeText(personalLink);

            linkStatus.textContent =
                "Your personal link has been copied! Share it on WhatsApp ❤️";

        } catch (error) {

            // Fallback for browsers without clipboard access
            const temporaryInput = document.createElement("textarea");

            temporaryInput.value = personalLink;

            document.body.appendChild(temporaryInput);

            temporaryInput.select();

            document.execCommand("copy");

            temporaryInput.remove();

            linkStatus.textContent =
                "Your personal link has been copied! Share it on WhatsApp ❤️";

        }

    });

    // Restart experience
    restartBtn.addEventListener("click", function () {

        showScene(0);

    });

});
