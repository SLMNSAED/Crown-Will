// THE RELAY SERVER: some networks (school, mobile internet, some phone hotspots) do not let two browsers talk to each other directly.
// Then the messages go through this server in the middle. It is only used when the direct way does not work. Empty = no relay.
// These are the RELAY's own username and password, never the password you log in to the website with: everybody who opens the game can read this file.
export const RELAY = {
  server: 'free.expressturn.com:3478',
  username: '000000002113666870',
  password: 'OkZkep+7smzLeYQvSIivsr1HHzk=',
};

// the list the browser needs: both ways to reach the relay (udp is faster, tcp gets through more networks)
export function relayServers() {
  const server = RELAY.server.trim(), username = RELAY.username.trim(), credential = RELAY.password.trim();
  if (!server || !username || !credential) return [];
  const m = /^(turns?):/i.exec(server), kind = m ? m[1].toLowerCase() : 'turn', address = server.replace(/^turns?:(\/\/)?/i, '').replace(/[?/].*$/, '');
  return [{ urls: (kind === 'turns' ? ['tcp'] : ['udp', 'tcp']).map(way => `${kind}:${address}?transport=${way}`), username, credential }];
}