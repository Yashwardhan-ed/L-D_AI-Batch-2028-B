// Links may have closing Markdown punctuation after the retrieved URL.
export function withSources(answer, urls) {
  const links = answer.match(/https?:\/\/[^\s<>\]]+/g) ?? [];
  const retrieved = [...urls];
  for (const link of links) {
    if (
      !retrieved.some(
        (url) =>
          link.startsWith(url) && /^[).,*]*$/.test(link.slice(url.length)),
      )
    )
      throw Error("Unverified link");
  }
  if (urls.size && !links.length && answer.trim())
    return answer + "\nRetrieved sources:\n" + retrieved.join("\n");
  return answer;
}
