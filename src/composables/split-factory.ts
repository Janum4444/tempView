import { SplitFactory } from '@splitsoftware/splitio'

let client = initializeSplitClient('anonymous')

function initializeSplitClient(key: string) {
  const factory = SplitFactory({
    core: {
      authorizationKey: import.meta.env.VITE_APP_AUTHORIZATION_KEY, // Replace with your actual Split.io SDK key
      key: key,
    },
  })
  return factory.client()
}

function updateSplitClientKey(newKey: string) {
  if (!newKey) return;
  const availableKey = sessionStorage.getItem("split.io.key");
  const parsedKey = availableKey ? JSON.parse(availableKey) : [];
  if (parsedKey.includes(newKey)) {
    return;
  }
  client.destroy() // Destroy the old client instance
  parsedKey.push(newKey);
  sessionStorage.setItem("split.io.key", JSON.stringify(parsedKey));
  client = initializeSplitClient(newKey) // Reinitialize the client with the new key
}

// Export client and update function
export { client, updateSplitClientKey }
