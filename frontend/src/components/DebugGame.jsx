import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function DebugGame({ compId }) {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  
  const [code, setCode] = useState(`function reverseLinkedList(head) {
  let prev = null;
  let current = head;
  
  while (current !== null) {
    let nextNode = current.next;
    current.next = prev;
    prev = current;
    
    // BUG IS HERE
    current = current.next;
  }
  return prev;
}`);
  const navigate = useNavigate();

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      navigate(`/results/${compId}?score=0`);
    }
  }, [timeLeft, navigate, compId]);

  const testHarness = `
function createList(arr) {
  if (arr.length === 0) return null;
  let head = { val: arr[0], next: null };
  let curr = head;
  for(let i=1; i<arr.length; i++) {
    curr.next = { val: arr[i], next: null };
    curr = curr.next;
  }
  return head;
}
function printList(head) {
  let res = [];
  let curr = head;
  while(curr) { res.push(curr.val); curr = curr.next; }
  return res.join('->');
}
try {
  let list = createList([1,2,3,4,5]);
  let reversed = reverseLinkedList(list);
  let out = printList(reversed);
  if(out === '5->4->3->2->1') {
    console.log("PASS");
  } else {
    console.log("FAIL: Expected 5->4->3->2->1 but got " + out);
  }
} catch (e) {
  console.log("ERROR: " + e.message);
}
`;

  const runCode = async () => {
    setIsRunning(true);
    setOutput("Executing securely on sandbox...");
    try {
      const response = await fetch("https://emkc.org/api/v2/piston/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "javascript",
          version: "18.15.0",
          files: [{ content: code + "\\n" + testHarness }]
        })
      });
      
      const data = await response.json();
      const runResult = data.run;
      const stdOutStr = runResult.stdout || "";
      const stdErrStr = runResult.stderr || "";
      
      if (stdErrStr) {
        setOutput(stdErrStr);
      } else {
        setOutput(stdOutStr);
      }
    } catch (err) {
      setOutput("API Error: Could not reach sandbox environment.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = () => {
    if (output.includes("PASS")) {
      const score = 500 + timeLeft;
      navigate(`/results/${compId}?score=${score}`);
    } else {
      alert("Tests are not passing yet! Run your code and check the output console.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full pt-4 h-[75vh] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold gradient-text">Challenge: Reverse Linked List</h2>
          <p className="text-gray-400 text-sm mt-1">Fix the bug so it outputs a reversed list.</p>
        </div>
        <div className="glass-card px-6 py-2 flex items-center space-x-3 border-secondary/30">
          <span className="w-3 h-3 rounded-full bg-secondary animate-pulse"></span>
          <span className={`text-2xl font-mono font-bold ${timeLeft < 60 ? 'text-accent' : 'text-secondary'}`}>
            {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
        className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden"
      >
        {/* Editor Column */}
        <div className="glass-card flex flex-col overflow-hidden border-white/5 relative h-full">
          <div className="bg-[#1e1e1e] px-4 py-2 border-b border-[#333] flex gap-2 items-center">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-4 text-xs font-mono text-gray-400">solution.js</span>
          </div>
          
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-grow bg-[#1e1e1e] text-[#d4d4d4] font-mono p-4 resize-none focus:outline-none focus:ring-0 leading-relaxed tracking-wide text-sm scrollbar-thin scrollbar-thumb-white/10"
            spellCheck="false"
          />
        </div>

        {/* Output Console & Actions */}
        <div className="flex flex-col gap-4 h-full">
          <div className="glass-card flex-grow flex flex-col border-white/5 overflow-hidden">
            <div className="bg-[#121212] px-4 py-2 border-b border-[#333] flex items-center shadow-lg z-10">
              <span className="text-xs font-mono text-gray-400">Terminal (Piston Sandbox API)</span>
            </div>
            <div className="flex-grow bg-[#0c0c0c] p-4 overflow-auto font-mono text-sm leading-relaxed whitespace-pre-wrap flex flex-col">
              <div className="text-gray-500 mb-2">$ node solution.js</div>
              {isRunning && <span className="text-yellow-400 animate-pulse">Running Code Sandbox...</span>}
              {!isRunning && output && (
                 <span className={output.includes("PASS") ? "text-green-400" : "text-red-400"}>
                   {output}
                 </span>
              )}
            </div>
          </div>

          <div className="glass-card bg-background/80 p-4 border-white/5 flex justify-between items-center">
            <div className="text-xs font-mono flex items-center space-x-2 text-green-400">
              <span className="w-2 h-2 rounded-full bg-green-400 block animate-pulse"></span>
              <span>Sandbox API Connected</span>
            </div>
            <div className="space-x-4">
              <button 
                onClick={runCode}
                disabled={isRunning}
                className="px-6 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors font-semibold"
              >
                Run Tests
              </button>
              <button onClick={handleSubmit} className="btn-primary py-2 px-8 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                Submit Result
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
