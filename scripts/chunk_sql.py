import os

def chunk_sql_file(input_file, output_prefix, lines_per_chunk=200):
    with open(input_file, 'r') as f:
        lines = f.readlines()

    chunk_num = 0
    current_lines = []
    
    # Simple state machine to ensure we don't break in the middle of a statement
    # We assume standard formatting where statements end with );\n
    
    for line in lines:
        current_lines.append(line)
        
        # Check if we should split, but ONLY if we are at the end of a statement
        if len(current_lines) >= lines_per_chunk and line.strip().endswith(');'):
            write_chunk(output_prefix, chunk_num, current_lines)
            chunk_num += 1
            current_lines = []
            
    # Write remaining
    if current_lines:
        write_chunk(output_prefix, chunk_num, current_lines)

def write_chunk(prefix, num, lines):
    filename = f"{prefix}{num:03d}.sql"
    with open(filename, 'w') as f:
        f.writelines(lines)
    print(f"Created {filename} with {len(lines)} lines")

if __name__ == "__main__":
    chunk_sql_file("seed_biblioteca_fixed.sql", "seed_bib_chunk_sc_")
