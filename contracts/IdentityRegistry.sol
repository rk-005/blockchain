// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract IdentityRegistry is AccessControl {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    struct KYCSeal {
        bytes32 identityHash;
        address initialIssuer;
        uint256 verificationDate;
    }

    mapping(address => KYCSeal) public userSeals;

    event IdentitySealCreated(address indexed user, bytes32 identityHash, address indexed issuer, uint256 when);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ISSUER_ROLE, msg.sender);
    }

    // >>> ADD THIS <<<
    function createIdentitySeal(address user, bytes32 identityHash)
        external
        onlyRole(ISSUER_ROLE)
    {
        require(user != address(0), "zero user");
        require(userSeals[user].identityHash == bytes32(0), "already set");
        userSeals[user] = KYCSeal({
            identityHash: identityHash,
            initialIssuer: msg.sender,
            verificationDate: block.timestamp
        });
        emit IdentitySealCreated(user, identityHash, msg.sender, block.timestamp);
    }
}
