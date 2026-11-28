/** Full page load: drops every piece of client state (router cache, query cache, kept-alive routes). */
export const reloadTo = (url: string): void => {
  window.location.replace(url);
};
