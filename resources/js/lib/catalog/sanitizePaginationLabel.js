const sanitizePaginationLabel = (label = "") =>
    label
        .replace(/<[^>]+>/g, "")
        .replace(/&laquo;|&lsaquo;/gi, "«")
        .replace(/&raquo;|&rsaquo;/gi, "»")
        .replace(/&hellip;/gi, "…")
        .replace(/&nbsp;/gi, " ")
        .trim();

export default sanitizePaginationLabel;
