// Original CyberStudy lessons. These are reading exercises, not hosted machines.
// Stable IDs let the catalog save progress without changing existing chapter IDs.
const catalogLearning = [
  {
    id: 'linux-essentials',
    title: 'Linux essentials',
    topic: 'Linux',
    difficulty: 'Beginner',
    minutes: 20,
    summary: 'Read paths, inspect a small log, and explain file permissions before using a real terminal.',
    icon: 'terminal',
    color: 'amber',
    sections: [
      {
        title: '1. Know where a command will work',
        body: 'A terminal displays a text interface; the shell interprets the commands you enter. Your current directory affects relative paths. In the example below, notes.txt means the file inside practice, while /home/learner/notes.txt names a different location. pwd reports your current directory and ls lists its entries. You can follow this exercise on paper. If you already have Linux or WSL, try only these read-only commands in your own folder.',
        code: 'Current directory: /home/learner/practice\nRelative path:     notes.txt\nAbsolute path:     /home/learner/practice/notes.txt\nParent directory: /home/learner'
      },
      {
        title: '2. Read the evidence before filtering it',
        body: 'Logs are records of events, not verdicts. Read the four fictional lines below and identify the time, account and result in each. A text search for FAIL would select three lines. It would not prove that a particular account was compromised. Keep the original order and include the successful event in your notes: filtering too early can hide context. In a real investigation, also record the time zone and where the log came from.',
        code: '09:00 user=maya result=FAIL\n09:01 user=maya result=FAIL\n09:02 user=maya result=SUCCESS\n09:03 user=omar result=FAIL'
      },
      {
        title: '3. Translate permissions into a decision',
        body: 'For an ordinary file, read permits viewing its contents, write permits changing it, and execute permits running it as a program. Linux groups these permissions into owner, group and others. The mode rw-r----- gives the owner read and write, the group read, and everyone else no access through these mode bits. This is also written 640: read is 4, write is 2 and execute is 1. Directory permissions have different effects; directory execute means traversal. Never solve a permission error by automatically granting everyone access.',
        code: 'rw-  r--  ---\nowner group others\n 6     4     0'
      }
    ],
    activity: {
      title: 'Make a one-page log note',
      instructions: 'Using only the fictional log above, write the number of failed attempts for each account, one fact you can support, and one question you still need to investigate. Then choose permissions for a report that its owner may edit, its group may read, and others may not access. No terminal is required.',
      expected: 'Maya has two failures and Omar has one. Maya later has a successful event, but the log alone does not establish who signed in. A useful question is whether Maya recognises that successful login. The requested report mode is 640.'
    },
    check: {
      question: 'A report has mode 640. What may a group member do through these mode bits?',
      options: ['Read and edit it', 'Read it only', 'Run it as a program', 'Change its owner'],
      answer: 1,
      explanation: 'The middle digit is 4, meaning read only for the group. The owner has 6, or read plus write. These are ordinary file mode permissions, not a promise that every other access-control mechanism permits access.'
    },
    sources: [
      {title: 'Ubuntu: The Linux command line for beginners', url: 'https://ubuntu.com/tutorials/command-line-for-beginners'}
    ]
  },
  {
    id: 'networking-fundamentals',
    title: 'Networking fundamentals',
    topic: 'Networking',
    difficulty: 'Beginner',
    minutes: 20,
    summary: 'Follow a web request through DNS, IP addresses and ports, then diagnose a fictional connection problem.',
    icon: 'network',
    color: 'blue',
    sections: [
      {
        title: '1. Separate the name from the destination',
        body: 'A person remembers a hostname such as portal.example; a network delivers traffic using addresses. DNS supplies records associated with names, including address records. DNS does not load the web page itself. A device on a local network sends traffic for other networks toward a suitable router, often its default gateway. The addresses and names in this lesson are reserved examples: do not try to contact or scan them.',
        code: 'Fictional lookup:\nportal.example -> 192.0.2.40\n\nBrowser -> local router -> destination network -> web server'
      },
      {
        title: '2. Understand what a port tells you',
        body: 'IP identifies the destination interface; a transport port helps identify an endpoint on that device. In our TCP-based example, the browser uses a temporary client port and contacts destination port 443. TCP provides an ordered byte stream and retransmission mechanisms. UDP sends individual datagrams without those built-in guarantees. HTTPS commonly uses port 443, but a port number alone does not prove which application is running. HTTP/3 uses QUIC over UDP, so not every HTTPS connection uses TCP.',
        code: 'Example connection only:\nclient 192.0.2.10:52100 -> server 192.0.2.40:443\nTransport: TCP\nApplication: HTTPS in this fictional scenario'
      },
      {
        title: '3. Diagnose one layer at a time',
        body: 'Suppose your device connects to Wi-Fi, but a browser says it cannot resolve portal.example. Investigate name resolution before changing firewall rules. If the name resolves but the connection times out, examine reachability, service availability and filtering. If the connection works but the server returns an access-denied response, investigate application authorization. These are starting hypotheses, not certain diagnoses. Record the exact error, time and what still works so that someone else can reproduce your observation.',
        code: 'A: Name lookup fails.\nB: Name lookup works; connection times out.\nC: Connection works; server returns access denied.\n\nDifferent observations suggest different next checks.'
      }
    ],
    activity: {
      title: 'Build a troubleshooting map',
      instructions: 'Draw three boxes labelled name lookup, connection and application. Place observations A, B and C from the lesson into the appropriate box. Write one question for the administrator for each observation. Use the supplied scenario; no network scanning or configuration changes are needed.',
      expected: 'A belongs to name lookup: is the configured resolver returning the expected record? B belongs to connection: is the service reachable and listening? C belongs to application: should this signed-in user have permission? Keep each observation separate from your proposed explanation.'
    },
    check: {
      question: 'A hostname resolves correctly, a connection succeeds, and the server replies that access is denied. Which layer should you investigate next?',
      options: ['The application permission decision', 'Only the spelling of the DNS name', 'The colour of the network cable', 'Whether every port is open'],
      answer: 0,
      explanation: 'You have evidence that name resolution and a connection worked. The access-denied response points toward the application permission decision. You still need context, such as the signed-in account and the requested resource.'
    },
    sources: [
      {title: 'MDN: DNS', url: 'https://developer.mozilla.org/en-US/docs/Glossary/DNS'},
      {title: 'MDN: TCP', url: 'https://developer.mozilla.org/en-US/docs/Glossary/TCP'},
      {title: 'RFC Editor: IPv4 documentation address blocks', url: 'https://www.rfc-editor.org/info/rfc5737/'}
    ]
  },
  {
    id: 'git-security',
    title: 'Git for security learners',
    topic: 'Git',
    difficulty: 'Beginner',
    minutes: 20,
    summary: 'Understand snapshots, review a small change, and keep credentials out of a learning portfolio.',
    icon: 'git',
    color: 'coral',
    sections: [
      {
        title: '1. Separate editing, staging and committing',
        body: 'Git records a project history as commits. Editing a file changes your working copy. Staging selects content for the next commit; committing records that selected snapshot locally. Uploading commits to a remote repository is a separate operation. A useful learning habit is to make one understandable change, review it, then record why you made it. A commit is a checkpoint, not proof that code works or that an application has been deployed.',
        code: 'Working copy: edits you are making\nStaging area: content selected for the next commit\nLocal history: recorded commits\nRemote: a separate repository you may synchronise with'
      },
      {
        title: '2. Inspect before selecting changes',
        body: 'git status shows which files are changed, staged or untracked. git diff displays unstaged changes, and git diff --staged shows changes selected for the next commit. Read both the file names and the actual content. In the fictional change below, the old sentence overstates what HTTPS guarantees. The replacement explains its real purpose. A focused commit message could be: Clarify that HTTPS protects transport. You can review this example without installing Git.',
        code: 'Example lesson diff:\n- HTTPS proves a website is honest.\n+ HTTPS protects data in transit and authenticates the server\n+ according to certificate validation; it does not prove honesty.\n\nRead-only review commands, if Git is already installed:\ngit status\ngit diff\ngit diff --staged'
      },
      {
        title: '3. Protect secrets before a commit exists',
        body: 'Your portfolio should contain sample data and setup instructions, not real passwords, access tokens or private student records. A .gitignore rule can keep an untracked local file out of ordinary Git additions, but it does not erase an already tracked file or earlier commits. Review changes before sharing them. If a real credential is exposed, revoke or rotate it through the provider first, then coordinate any repository cleanup; deleting the visible line alone does not make the credential safe.',
        code: 'Safe example value: API_TOKEN=replace-with-your-own-token\nUnsafe portfolio content: a real active credential\n\nA placeholder explains the expected setting without sharing a secret.'
      }
    ],
    activity: {
      title: 'Review a pretend commit',
      instructions: 'A learner plans to commit lesson.md, screenshot.png and .env. The lesson corrects the HTTPS sentence. The screenshot shows a private student email, and .env contains a real token. Write what belongs in the commit, what needs editing or excluding, and a short commit message. Do not use real credentials in this exercise.',
      expected: 'Include the reviewed lesson correction. Remove private information from the screenshot before including it, or omit the screenshot. Keep the real .env out of the repository and provide a placeholder example if needed. A suitable message is: Correct the HTTPS explanation. If the token was already exposed, rotate it before cleanup.'
    },
    check: {
      question: 'A real access token was committed and pushed. What is the first security action?',
      options: ['Only add .env to .gitignore', 'Rename the repository', 'Revoke or rotate the exposed token', 'Make another commit that leaves the token active'],
      answer: 2,
      explanation: 'Revoke or rotate the token at its provider so the exposed value can no longer grant access. Repository cleanup may also be needed, but ignoring a file or deleting the latest visible line does not invalidate a credential or erase existing copies.'
    },
    sources: [
      {title: 'Git: What is Git?', url: 'https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F'},
      {title: 'Git: git status reference', url: 'https://git-scm.com/docs/git-status'},
      {title: 'GitHub: Removing sensitive data from a repository', url: 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository'}
    ]
  },
  {
    id: 'python-log-analysis',
    title: 'Python log analysis',
    topic: 'Python',
    difficulty: 'Beginner',
    minutes: 25,
    summary: 'Trace a small Python program that counts failed logins and explain what its output can and cannot tell you.',
    icon: 'code',
    color: 'violet',
    sections: [
      {
        title: '1. Turn a row into fields',
        body: 'Automation is easier when you know the input format. Our invented log uses exactly three whitespace-separated fields: time, username and result. Each row is a string. split() separates it into a list of fields. Before reading a field by position, check that the list has the expected length. Real logs can have missing fields, spaces inside values and changing formats; this tiny parser is only for the sample format, not a general log-ingestion system.',
        code: 'rows = [\n    "09:00 aisha FAIL",\n    "09:01 ravi FAIL",\n    "09:02 aisha SUCCESS",\n    "09:03 aisha FAIL",\n    "incomplete"\n]'
      },
      {
        title: '2. Count with a dictionary',
        body: 'A dictionary associates a key with a value. Here the key is a username and the value is a failure count. The loop visits each row. Invalid rows are counted separately, and successful events are not added to failure totals. counts.get(user, 0) returns the existing count or zero for a new user. Trace the code by hand first. If Python 3 is already installed, the two code blocks can be combined in a local file and run; this page itself does not execute Python.',
        code: 'counts = {}\nskipped = 0\nfor row in rows:\n    fields = row.split()\n    if len(fields) != 3:\n        skipped += 1\n        continue\n    time, user, result = fields\n    if result == "FAIL":\n        counts[user] = counts.get(user, 0) + 1\nprint(counts)\nprint("Skipped rows:", skipped)'
      },
      {
        title: '3. Report the limits of a result',
        body: 'The result is two failed events for Aisha, one for Ravi, and one skipped row. A count has no automatic meaning without a time window, normal behaviour and additional evidence. This script neither verifies who made the attempts nor identifies a compromised account. A useful report says what data was analysed, what was excluded and what should be checked next. For this sample, ask whether Aisha recognises the successful event, and examine why the incomplete row lacked fields.',
        code: "Expected output:\n{'aisha': 2, 'ravi': 1}\nSkipped rows: 1"
      }
    ],
    activity: {
      title: 'Trace before running',
      instructions: 'Make a table with one row per loop iteration and columns for user, result, counts and skipped. Predict the final output. Then mentally append the fictional line "09:04 ravi FAIL" and predict what changes. Explain why neither output proves an attack. You can complete everything on paper.',
      expected: 'Initially the counts are aisha: 2 and ravi: 1, with one skipped row. Appending the valid Ravi failure changes Ravi to 2 and leaves skipped at 1. The program counts matching records; it does not establish intent, identity or account compromise.'
    },
    check: {
      question: 'Why does the program check len(fields) before unpacking a row?',
      options: ['To encrypt the log', 'To guarantee every login is genuine', 'To remove all successful logins from the original data', 'To avoid treating a malformed row as three valid fields'],
      answer: 3,
      explanation: 'The sample parser expects exactly three fields. Checking length lets it record and skip malformed input rather than fail during unpacking. It still needs stronger validation before it could handle a different or untrusted real-world format.'
    },
    sources: [
      {title: 'Python tutorial: Data structures', url: 'https://docs.python.org/3/tutorial/datastructures.html'},
      {title: 'Python tutorial: Control flow', url: 'https://docs.python.org/3/tutorial/controlflow.html'}
    ]
  },
  {
    id: 'web-security-basics',
    title: 'Web security basics',
    topic: 'Web Security',
    difficulty: 'Beginner',
    minutes: 20,
    summary: 'Trace a request, separate sign-in from permission checks, and design access rules for a fictional student portal.',
    icon: 'shield',
    color: 'green',
    sections: [
      {
        title: '1. Follow the request and response',
        body: 'A browser sends a request for a resource and the server returns a response. The request includes a method and a target; the response includes a status and may contain a body. In the fictional example below, GET asks to retrieve a report. HTTPS protects the communication in transit, but it cannot fix a server that returns the wrong student\'s report. Transport security and application access control solve different problems.',
        code: 'Illustrative request, not a command:\nGET /reports/42\nHost: portal.example\n\nThe server must decide whether this user may read report 42.'
      },
      {
        title: '2. Check permission on the server',
        body: 'Authentication establishes the user identity associated with a session. Authorization decides whether that identity may perform the requested action on the requested resource. A hidden button is not an access rule: a client can send a request without clicking the interface. For a student report, the server must verify the session and the relationship between the user and that report on each request. Use an explicit deny decision when the required permission is absent.',
        code: 'Design sketch, not a deployable server:\n1. Verify the session.\n2. Find the requested report.\n3. Check whether the user may read this report.\n4. If permission is absent, return no report data.\n5. If permission is present, return only the allowed data.'
      },
      {
        title: '3. Test both the allowed and denied cases',
        body: 'A successful test for the report owner is only half the story. Also test another student, a signed-out visitor and a staff member without an assigned permission. Include both viewing and editing: permission to read does not automatically permit a change. Use invented identities and records in an authorised test environment. In this lesson you can reason from the access table without making requests to any real website.',
        code: 'Fictional policy for report 42:\nOwner, student A: read own report; cannot change marks\nStudent B: no access to student A\'s report\nAssigned teacher: read and update marks\nSigned-out visitor: no report access'
      }
    ],
    activity: {
      title: 'Write four permission tests',
      instructions: 'For the policy above, write the expected result for: student A reads report 42; student A edits its marks; student B reads it; the assigned teacher edits it. For each denied action, state what information the response must not contain. This is a paper design exercise using fictional data.',
      expected: 'Allow A to read, deny A\'s mark edit, deny B\'s read, and allow the assigned teacher\'s edit after authorization. A denied response must not include the protected report contents or apply the requested mark change. A generic refusal is not enough if private data still appears in the response body.'
    },
    check: {
      question: 'A student cannot see another student\'s report button. What still needs to enforce access?',
      options: ['Only the page styling', 'The server, on every protected request', 'Only an unpredictable-looking report number', 'Only the browser back button'],
      answer: 1,
      explanation: 'The server must enforce authorization for the requested report on every protected request. Hiding controls and making identifiers difficult to guess can affect the interface, but they do not establish permission.'
    },
    sources: [
      {title: 'MDN: Overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'},
      {title: 'OWASP: Authorization guidance', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'}
    ]
  },
  {
    id: 'cloud-security-foundations',
    title: 'Cloud security foundations',
    topic: 'Cloud',
    difficulty: 'Beginner',
    minutes: 20,
    summary: 'Map responsibility, design limited access, and plan recovery for a fictional cloud project without opening an account.',
    icon: 'cloud',
    color: 'sky',
    sections: [
      {
        title: '1. Ask who controls each layer',
        body: 'Cloud services still need security decisions. The provider operates underlying infrastructure, while customers remain responsible for their data and the settings they control. The exact boundary depends on the service: a virtual machine usually leaves more operating-system work to the customer than a managed service does. For any project, list the service, its owner and who patches, configures and monitors each layer. This lesson uses a fictional design only; no cloud account or paid resource is needed.',
        code: 'Project: a fictional club attendance application\nData: private member attendance\nService: managed storage\nQuestion: who decides which identities may read each object?\nAnswer: the customer must configure the permitted access.'
      },
      {
        title: '2. Give each identity a narrow job',
        body: 'An identity may represent a person or an application. Give it only the actions and resources needed for its task. A reporting job that reads attendance does not need to delete objects or administer accounts. Prefer temporary workload credentials through supported roles instead of embedding long-lived keys in code. Protect human access with MFA and review unused permissions. Encryption at rest does not compensate for a permission policy that lets anyone download the data.',
        code: 'Paper access design:\nReporting job -> read attendance only\nAttendance editor -> read and update attendance\nPublic visitor -> no private attendance access\nRecovery operator -> restore protected backups when authorised'
      },
      {
        title: '3. Design for mistakes and recovery',
        body: 'Imagine an editor accidentally overwrites last week\'s attendance. Decide which protected copy can restore it, who may perform the restore and how you will verify that the recovered data is correct. Keep an audit trail of sensitive access and permission changes, and protect logs from casual alteration. A successful backup job is not a recovery test. Record a restore exercise and compare its result with the expected sample data before relying on the process.',
        code: 'Fictional recovery evidence:\nExpected sample: 12 attendance records\nRestored sample: 12 attendance records\nCheck: compare record contents, not only the count\nRecord: restore time, operator and verification result'
      }
    ],
    activity: {
      title: 'Review a cloud design on paper',
      instructions: 'A club proposes public read access to its private attendance files, one shared administrator login, and a backup that has never been restored. Write a correction for each choice and assign an owner. Keep the exercise on paper; do not create services or change a real account.',
      expected: 'Restrict attendance access to named roles with a legitimate need. Use individual identities with suitable MFA and limited permissions instead of a shared administrator login. Assign a recovery owner to test a restore with fictional records and document the result. The provider operating the infrastructure does not remove these customer decisions.'
    },
    check: {
      question: 'Who must configure which users may access a customer\'s private cloud attendance data?',
      options: ['The customer responsible for the application and its access settings', 'Nobody, because encryption makes access policies unnecessary', 'Any public visitor', 'Only the provider\'s physical security team'],
      answer: 0,
      explanation: 'Customers must configure the access controls they own for their data and applications. The provider handles parts of the infrastructure; the division varies by service. Encryption and provider security do not replace a deliberate customer permission policy.'
    },
    sources: [
      {title: 'AWS: Shared responsibility model', url: 'https://aws.amazon.com/compliance/shared-responsibility-model/'},
      {title: 'AWS: Identity and access management best practices', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html'}
    ]
  }
];
