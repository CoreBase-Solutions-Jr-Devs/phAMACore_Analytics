const BRANCHES_CACHE_KEY = "phAMACore_cached_branches";
const ACTIVE_BRANCH_PREFIX = "phAMACore_active_branch_";

export const cleanBranchName = (rawName) => {
  if (!rawName || typeof rawName !== "string") return rawName || "";
  const trimmed = rawName.trim();
  if (!trimmed) return "";

  const match = trimmed.match(/^.+?(?:\s+[-–—:|]\s*|\s*[-–—:|]\s+)(.+)$/);
  if (match && match[1]) {
    return match[1].trim();
  }
  return trimmed;
};

const isLocalStorageAvailable = () => {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
};

export const saveCachedBranches = (branches) => {
  if (!branches || !isLocalStorageAvailable()) return;
  try {
    const list = Array.isArray(branches) ? branches : Object.values(branches);
    if (!list.length) return;

    const existing = getCachedBranchesMap();
    list.forEach((b) => {
      if (!b) return;
      const code = b.branchCode ?? b.bcode ?? b.branch_ID;
      const rawName = b.branchName ?? b.brancH_NAME ?? b.branch_name;
      const name = cleanBranchName(rawName);
      if (code != null && name) {
        existing[String(code)] = String(name).trim();
      }
    });
    window.localStorage.setItem(BRANCHES_CACHE_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error("Error saving cached branches to localStorage:", e);
  }
};

export const getCachedBranchesMap = () => {
  if (!isLocalStorageAvailable()) return {};
  try {
    const data = window.localStorage.getItem(BRANCHES_CACHE_KEY);
    if (!data) return {};
    const parsed = JSON.parse(data);
    const cleaned = {};
    for (const [k, v] of Object.entries(parsed)) {
      cleaned[k] = cleanBranchName(v);
    }
    return cleaned;
  } catch (e) {
    return {};
  }
};

export const getCachedBranchName = (branchCode) => {
  if (branchCode == null) return "";
  const map = getCachedBranchesMap();
  return cleanBranchName(map[String(branchCode)] || "");
};

export const saveActiveBranch = (section, branchCode) => {
  if (!section || !isLocalStorageAvailable()) return;
  try {
    if (branchCode == null) {
      window.localStorage.removeItem(`${ACTIVE_BRANCH_PREFIX}${section}`);
    } else {
      window.localStorage.setItem(`${ACTIVE_BRANCH_PREFIX}${section}`, String(branchCode));
    }
  } catch (e) {
    console.error("Error saving active branch to localStorage:", e);
  }
};

export const getActiveBranch = (section) => {
  if (!section || !isLocalStorageAvailable()) return null;
  try {
    const val = window.localStorage.getItem(`${ACTIVE_BRANCH_PREFIX}${section}`);
    return val ? Number(val) : null;
  } catch (e) {
    return null;
  }
};

export const resolveBranchName = (branchCode, branchesList = [], fallbackList = []) => {
  if (branchCode == null) return "";
  const codeNum = Number(branchCode);

  if (Array.isArray(branchesList) && branchesList.length > 0) {
    const match = branchesList.find(
      (b) => Number(b?.branchCode ?? b?.bcode ?? b?.branch_ID) === codeNum
    );
    const rawName = match?.branchName ?? match?.brancH_NAME ?? match?.branch_name;
    if (rawName) {
      const name = cleanBranchName(rawName);
      saveCachedBranches([{ branchCode: codeNum, branchName: name }]);
      return name;
    }
  }

  if (Array.isArray(fallbackList) && fallbackList.length > 0) {
    const match = fallbackList.find(
      (item) => Number(item?.branch_ID ?? item?.branchcode ?? item?.branchCode) === codeNum
    );
    const rawName = match?.brancch_Name ?? match?.branch_name ?? match?.branchName;
    if (rawName) {
      const name = cleanBranchName(rawName);
      saveCachedBranches([{ branchCode: codeNum, branchName: name }]);
      return name;
    }
  }

  const cached = getCachedBranchName(codeNum);
  if (cached) {
    return cleanBranchName(cached);
  }

  return `Branch ${codeNum}`;
};
