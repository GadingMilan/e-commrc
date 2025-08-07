const form = document.getElementById("content");

form.addEventListener("submit", async(event) => {
    event.preventDefault(); // Mencegah aksi default

    const formData = new FormData(form); // Mengumpulkan data

    try {
        const response = await fetch(form.action, {
            method: form.method,
            body: formData,
            headers: {
                Accept: "application/json",
            },
        });

        if (response.ok) {
            alert("Your message has been sent successfully!");
            form.reset(); // Me-reset Form
        } else {
            alert("There was an error sending your message. Please try again.");
        }
    } catch (error) {
        alert("An error occurred. Please check your connection and try again.");
    }
});