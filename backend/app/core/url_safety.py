from __future__ import annotations

import ipaddress
import socket
from urllib.parse import urlparse

from app.core.config import settings
from app.core.runtime import is_desktop_runtime


BLOCKED_METADATA_IPS = {
    ipaddress.ip_address("169.254.169.254"),
    ipaddress.ip_address("100.100.100.200"),
}


class UnsafeServiceURL(ValueError):
    pass


def _allow_private_targets(allow_private: bool | None) -> bool:
    if allow_private is not None:
        return allow_private
    return is_desktop_runtime() or settings.is_development


def _resolve_host(hostname: str) -> set[ipaddress._BaseAddress]:
    try:
        results = socket.getaddrinfo(hostname, None)
    except socket.gaierror as exc:
        raise UnsafeServiceURL(f"Unable to resolve host '{hostname}'") from exc

    addresses: set[ipaddress._BaseAddress] = set()
    for result in results:
        address = result[4][0]
        try:
            addresses.add(ipaddress.ip_address(address))
        except ValueError:
            continue
    if not addresses:
        raise UnsafeServiceURL(f"Host '{hostname}' resolved to no usable addresses")
    return addresses


def _assert_address_allowed(address: ipaddress._BaseAddress, *, allow_private: bool, service_name: str) -> None:
    if address in BLOCKED_METADATA_IPS:
        raise UnsafeServiceURL(f"{service_name} URL targets a blocked metadata address")
    if address.is_link_local:
        raise UnsafeServiceURL(f"{service_name} URL targets a blocked link-local address")
    if allow_private and (address.is_loopback or address.is_private):
        return
    if address.is_multicast or address.is_unspecified or address.is_reserved:
        raise UnsafeServiceURL(f"{service_name} URL targets a blocked non-routable address")
    if not allow_private and (address.is_loopback or address.is_private):
        raise UnsafeServiceURL(f"{service_name} URL targets a private address outside desktop/local mode")


def validate_url_for_service(
    value: str,
    *,
    service_name: str,
    allow_private: bool | None = None,
) -> str:
    normalized = value.strip()
    parsed = urlparse(normalized)
    if parsed.scheme not in {"http", "https"}:
        raise UnsafeServiceURL(f"{service_name} URL must use http:// or https://")
    if not parsed.hostname:
        raise UnsafeServiceURL(f"{service_name} URL must include a host")

    private_targets_allowed = _allow_private_targets(allow_private)
    try:
        direct_ip = ipaddress.ip_address(parsed.hostname)
        addresses = {direct_ip}
    except ValueError:
        addresses = _resolve_host(parsed.hostname)

    for address in addresses:
        _assert_address_allowed(
            address,
            allow_private=private_targets_allowed,
            service_name=service_name,
        )
    return normalized


def validate_host_port_for_service(
    host: str,
    *,
    port: int,
    use_ssl: bool,
    service_name: str,
    allow_private: bool | None = None,
) -> str:
    scheme = "https" if use_ssl else "http"
    return validate_url_for_service(
        f"{scheme}://{host}:{port}",
        service_name=service_name,
        allow_private=allow_private,
    )
