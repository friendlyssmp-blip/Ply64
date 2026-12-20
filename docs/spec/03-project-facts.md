# Section 3: PROJECT FACTS: WORKSPACE, GITHUB, GIT

---------------------------------------------------------------------
Workspace (local folder):
  C:\Users\sobri\OneDrive\Documentos\Ply64

GitHub repository (empty so far; push the first commit yourself):
  https://github.com/friendlyssmp-blip/Ply64
  SSH remote: git@github.com:friendlyssmp-blip/Ply64.git
  Default branch: main

SSH key information (for verification only): the SHA256 fingerprint
of the key registered for pushing is:
  SHA256:crxJxY6UWHGq71l1YOL+RwsQ1t8BaYkHcYBlINNcb2s
A fingerprint is NOT a secret and cannot be used to push by itself.
Pushing works only because the matching private key already exists on
this PC. Therefore:
  - Check it with: ssh-add -l   and   ssh -T git@github.com
  - Use the SSH remote. If SSH fails, try HTTPS with the Git
    Credential Manager already installed with Git for Windows.
  - If both fail, STOP and tell the user exactly what failed.
  - NEVER ask the user to paste a private key, token or password into
    the chat. NEVER write one into any file.

Git workflow:
  - Conventional Commits in English (feat:, fix:, chore:, docs:,
    refactor:, test:, perf:).
  - Commit at the end of every meaningful step; push at the end of
    every phase (and any time the user asks).
  - Tag releases as vMAJOR.MINOR.PATCH (start at v0.1.0).
  - The repository must be PUBLIC (or releases must live in a separate
    public repo). Reason: the desktop auto-updater downloads from
    GitHub Releases, and a private repo would force an access token
    inside the shipped app, which violates R2.

OneDrive WARNING (tell the user in your first message of Phase 0):
  The workspace is inside OneDrive. node_modules contains tens of
  thousands of small files; OneDrive will try to sync them, which is
  slow on an HDD, can lock files and can corrupt installs. Since
  everything lives on GitHub anyway, recommend moving the working
  folder to C:\Dev\Ply64. If the user insists on the OneDrive path,
  keep node_modules, dist, release and .turbo/.cache out of sync (for
  example by placing them behind a junction to a non-synced folder or
  by pausing sync while installing) and document the choice in
  docs/DECISIONS.md.
