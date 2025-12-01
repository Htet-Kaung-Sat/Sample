import "@/assets/css/AgentTree.css";
import { useState } from "react";

// Agent interface
interface Agent {
  id: string;
  children?: Agent[];
}

// Sample hierarchical data
const agentsData: Agent[] = [
  {
    id: "jk66662",
    children: [
      {
        id: "kkkk234",
        children: [
          {
            id: "agent1",
            children: [
              {
                id: "agent9",
                children: [{ id: "agent13" }, { id: "agent14" }],
              },
              { id: "agent10" },
              { id: "agent11" },
              { id: "agent12" },
            ],
          },
          { id: "agent5" },
          { id: "agent6" },
          { id: "agent7" },
          { id: "agent8" },
        ],
      },
      {
        id: "aa12345",
      },
      { id: "agent2" },
      { id: "agent3" },
      { id: "agent4" },
    ],
  },
];

const AgentTree = () => {
  const [selected, setSelected] = useState<string>("jk66662");

  const findAncestors = (
    id: string,
    agents: Agent[],
    path: Agent[] = []
  ): Agent[] | null => {
    for (const agent of agents) {
      if (agent.id === id) return path;
      if (agent.children) {
        const res = findAncestors(id, agent.children, [...path, agent]);
        if (res) return res;
      }
    }
    return null;
  };

  const ancestors = findAncestors(selected, agentsData) ?? [];

  // Recursive function to find clicked agent and return its children
  const findAgent = (id: string, agents: Agent[]): Agent | null => {
    for (const agent of agents) {
      if (agent.id === id) return agent;
      if (agent.children) {
        const found = findAgent(id, agent.children);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedAgent = findAgent(selected, agentsData);

  return (
    <div className="familyBox MarginTop20">
      {/* Top Parent Row */}
      <div className="familOneBox gap-4 items-center">
        {/* Render ancestors (root → immediate parent) */}
        {ancestors.map((a, idx) => (
          <div
            key={a.id}
            onClick={() => setSelected(a.id)}
            className={`familOne cursor-pointer ${
              selected === a.id ? "FontRed" : ""
            }`}
            style={{ marginLeft: `${idx * 100}px`, marginBottom: "30px" }}
          >
            <div className="familBlock">
              <div className="familBlockInner">
                <div className="familBlockLineTxt">{a.id}</div>
              </div>
            </div>
          </div>
        ))}

        {/* Render the selected node */}
        {selectedAgent && (
          <div
            key={selectedAgent.id}
            onClick={() => setSelected(selectedAgent.id)}
            className={`familOne cursor-pointer ${
              selected === selectedAgent.id ? "FontRed" : ""
            }`}
            style={{ marginLeft: `${ancestors.length * 100}px` }}
          >
            <div className="familBlock">
              <div className="familBlockInner">
                <div
                  className={`familBlockLineTxt ${
                    selected === selectedAgent.id ? "FontRed" : ""
                  }`}
                >
                  {selectedAgent.id}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Children Table */}
      {selectedAgent?.children && (
        <div
          className="familyTable Table"
          style={{
            width: `calc(100% - ${(ancestors.length + 1) * 100}px)`,
            marginLeft: `${(ancestors.length + 1) * 100}px`,
          }}
        >
          <div className="flex flex-wrap">
            {selectedAgent.children.map((child) => (
              <div
                key={child.id}
                onClick={() => setSelected(child.id)}
                className="familBlock cursor-pointer"
                style={{
                  width: "calc(100%/4.3)",
                  marginRight: "20px",
                  marginBottom: "20px",
                }}
              >
                <div className="familBlockInner">
                  <div className="familBlockLine">
                    <div
                      className={`familBlockLineTxt ${
                        selected === child.id ? "FontRed" : ""
                      }`}
                    >
                      {child.id}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentTree;
