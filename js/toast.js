export function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;

    container.appendChild(toast);

    // Stay visible for 3.5 seconds, then slide down
    setTimeout(() => {
        toast.classList.add('hide');
        // Remove from DOM after animation finishes
        setTimeout(() => {
            toast.remove();
        }, 600);
    }, 3500);
}