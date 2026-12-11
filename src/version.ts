import pkg from "../package.json" with { type: "JSON" };

const Version = pkg.version;

export default Version;
