package Model;

/**
 * Enum persistido como texto no banco (via @Enumerated(EnumType.STRING)).
 * Assim o valor gravado e legivel: ATIVO, DEVOLVIDO ou ATRASADO.
 */
public enum StatusEmprestimo {
    ATIVO,
    DEVOLVIDO,
    ATRASADO
}
