# Security

Please do not open an issue for a security problem. Report it privately with **Report a vulnerability** on the Security tab of this repository. Say what can happen, in which version, and how to see it.

We answer every report. Once there is a fix, it is published together with a note about the problem, which names you if you like.

## What counts

- The code of the components, such as text from outside that is run as HTML or as a link.
- The MCP server. It reads only inside the folder it is given, never writes and never uses the network. Any way around that is a security problem.
- The checker, which reads files but never runs them.
- The registry and the packages, if what is installed is not what is in this repository.

Fixes go into the latest version. Components are copied into your project, so read the changelog of an item and install it again to get the fix.
