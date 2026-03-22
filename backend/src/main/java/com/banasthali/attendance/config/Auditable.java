package com.banasthali.attendance.config;

import java.lang.annotation.*;

/**
 * Annotation to mark methods that should be audited
 * Usage: @Auditable on service methods that perform important operations
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Auditable {
    
    /**
     * Action type for this audit log
     */
    String action() default "";
    
    /**
     * Resource type being modified
     */
    String resourceType() default "";
    
    /**
     * Description of the operation
     */
    String description() default "";
}
